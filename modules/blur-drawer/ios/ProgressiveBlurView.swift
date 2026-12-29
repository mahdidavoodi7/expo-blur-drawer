import UIKit

/// A blur whose radius changes across the view: full at the drawer's side, weaker at the far side.
///
/// UIKit has no public API for this. With `.variable` the view sets Core Animation's `variableBlur`
/// filter on the backdrop of a `UIVisualEffectView`, which is private API. With `.system`, or when
/// that filter is missing, it lays two public system materials over each other: a weak one
/// everywhere, and the full one, which fades out to the far side.
final class ProgressiveBlurView: UIVisualEffectView {
  private static let filterName = "blurDrawer"
  private static let radiusKeyPath = "filters.\(filterName).inputRadius"
  private static let animationKey = "blurDrawer.radius"

  var method: BlurMethod = .variable {
    didSet {
      if method != oldValue {
        rebuild()
      }
    }
  }
  var maximumRadius: CGFloat = 0 {
    didSet {
      if maximumRadius != oldValue {
        setAmount(amount)
      }
    }
  }
  /// The share of the radius that is left at the far side, from 0 to 1.
  var falloff: CGFloat = 0.2 {
    didSet {
      if falloff != oldValue {
        rebuild()
      }
    }
  }
  var side: DrawerSide = .left {
    didSet {
      if side != oldValue {
        rebuild()
      }
    }
  }

  /// True when the amount must be set on every frame, because Core Animation cannot animate it.
  private(set) var needsFrameUpdates = false

  private var amount: CGFloat = 0
  private var filter: NSObject?
  private var systemBlurs: [SystemBlur] = []
  private var nearView: UIVisualEffectView?
  private var nearMask: CAGradientLayer?

  init() {
    super.init(effect: nil)
    isUserInteractionEnabled = false
    rebuild()
  }

  @available(*, unavailable)
  required init?(coder: NSCoder) {
    fatalError("init(coder:) has not been implemented")
  }

  deinit {
    systemBlurs.forEach { $0.stop() }
  }

  // MARK: - Amount

  func setAmount(_ value: CGFloat) {
    amount = min(max(value, 0), 1)
    guard systemBlurs.isEmpty else {
      systemBlurs.forEach { $0.setAmount(amount) }
      return
    }
    backdropLayer?.setValue(amount * maximumRadius, forKeyPath: Self.radiusKeyPath)
  }

  func animateAmount(from start: CGFloat, to end: CGFloat, animation: (String, CGFloat, CGFloat) -> CASpringAnimation) {
    guard !needsFrameUpdates, let backdropLayer else {
      // The frames that follow take it from here.
      setAmount(start)
      return
    }
    let from = min(max(start, 0), 1)
    setAmount(end)
    backdropLayer.add(
      animation(Self.radiusKeyPath, from * maximumRadius, amount * maximumRadius),
      forKey: Self.animationKey
    )
  }

  func stopAnimation() {
    backdropLayer?.removeAnimation(forKey: Self.animationKey)
  }

  // MARK: - Setup

  private var backdropLayer: CALayer? {
    return subviews.first?.layer
  }

  private func rebuild() {
    systemBlurs.forEach { $0.stop() }
    systemBlurs = []
    nearView?.removeFromSuperview()
    nearView = nil
    nearMask = nil
    filter = nil

    if method == .variable, let newFilter = Self.makeVariableFilter(mask: makeMaskImage()) {
      needsFrameUpdates = false
      effect = UIBlurEffect(style: .regular)
      filter = newFilter
      installFilter()
    } else {
      needsFrameUpdates = true
      buildSystemBlur()
    }
    setAmount(amount)
  }

  private func installFilter() {
    guard let filter, let backdropLayer else {
      return
    }
    // UIKit's own filters and tint are replaced: the drawer draws its tint itself.
    backdropLayer.filters = [filter]
    for view in subviews.dropFirst() {
      view.alpha = 0
    }
    if let window {
      backdropLayer.setValue(window.screen.scale, forKey: "scale")
    }
  }

  /// UIKit writes its own filters back when the view changes window or appearance.
  private func restoreFilterIfNeeded() {
    guard filter != nil, let backdropLayer else {
      return
    }
    let current = (backdropLayer.filters as? [NSObject])?.first
    if current?.value(forKey: "name") as? String != Self.filterName
      || subviews.dropFirst().contains(where: { $0.alpha != 0 }) {
      installFilter()
      setAmount(amount)
    }
  }

  private func buildSystemBlur() {
    let nearView = UIVisualEffectView()
    nearView.frame = bounds
    nearView.autoresizingMask = [.flexibleWidth, .flexibleHeight]
    contentView.addSubview(nearView)

    let gradient = CAGradientLayer()
    let near = UIColor.black.cgColor
    let far = UIColor.clear.cgColor
    gradient.colors = side == .left ? [near, near, far] : [far, near, near]
    gradient.locations = side == .left ? [0, 0.35, 1] : [0, 0.65, 1]
    gradient.startPoint = CGPoint(x: 0, y: 0.5)
    gradient.endPoint = CGPoint(x: 1, y: 0.5)
    nearView.layer.mask = gradient

    self.nearView = nearView
    nearMask = gradient
    systemBlurs = [SystemBlur(view: self, strength: falloff), SystemBlur(view: nearView, strength: 1)]
    setNeedsLayout()
  }

  override func layoutSubviews() {
    super.layoutSubviews()
    nearMask?.frame = bounds
    restoreFilterIfNeeded()
  }

  override func didMoveToWindow() {
    super.didMoveToWindow()
    if window != nil {
      restoreFilterIfNeeded()
      if let window, filter != nil {
        backdropLayer?.setValue(window.screen.scale, forKey: "scale")
      }
      if !systemBlurs.isEmpty {
        // Leaving a window ends the paused animators.
        rebuild()
      }
    }
  }

  override func traitCollectionDidChange(_ previousTraitCollection: UITraitCollection?) {
    super.traitCollectionDidChange(previousTraitCollection)
    restoreFilterIfNeeded()
    setNeedsLayout()
  }

  // MARK: - Filter

  private static func makeVariableFilter(mask: CGImage?) -> NSObject? {
    let selector = NSSelectorFromString("filterWithType:")
    guard let mask,
      let filterClass = NSClassFromString("CAFilter") as? NSObject.Type,
      filterClass.responds(to: selector),
      let filter = filterClass.perform(selector, with: "variableBlur")?.takeUnretainedValue() as? NSObject
    else {
      return nil
    }
    filter.setValue(filterName, forKey: "name")
    filter.setValue(0, forKey: "inputRadius")
    filter.setValue(mask, forKey: "inputMaskImage")
    filter.setValue(true, forKey: "inputNormalizeEdges")
    return filter
  }

  /// The alpha of this image, stretched over the view, is the share of the radius at each point.
  private func makeMaskImage() -> CGImage? {
    let width = 256
    let height = 4
    var pixels = [UInt8](repeating: 0, count: width * height * 4)
    for x in 0..<width {
      let position = CGFloat(x) / CGFloat(width - 1)
      let distance = side == .left ? position : 1 - position
      let alpha = UInt8((BlurProfile.strength(at: distance, falloff: falloff) * 255).rounded())
      for y in 0..<height {
        pixels[(y * width + x) * 4 + 3] = alpha
      }
    }
    return pixels.withUnsafeMutableBytes { buffer -> CGImage? in
      let context = CGContext(
        data: buffer.baseAddress,
        width: width,
        height: height,
        bitsPerComponent: 8,
        bytesPerRow: width * 4,
        space: CGColorSpaceCreateDeviceRGB(),
        bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue
      )
      return context?.makeImage()
    }
  }
}

/// Holds a system material part of the way in, which is how public API gets a weaker blur.
private final class SystemBlur {
  private let animator: UIViewPropertyAnimator
  private let strength: CGFloat

  init(view: UIVisualEffectView, strength: CGFloat) {
    self.strength = strength
    view.effect = nil
    animator = UIViewPropertyAnimator(duration: 1, curve: .linear) { [weak view] in
      view?.effect = UIBlurEffect(style: .systemUltraThinMaterial)
    }
    animator.pausesOnCompletion = true
    animator.pauseAnimation()
  }

  func setAmount(_ amount: CGFloat) {
    animator.fractionComplete = amount * strength
  }

  func stop() {
    animator.stopAnimation(true)
  }
}

enum BlurProfile {
  /// The share of the full radius at `distance` from the drawer's side, both from 0 to 1.
  static func strength(at distance: CGFloat, falloff: CGFloat) -> CGFloat {
    let x = min(max(distance, 0), 1)
    let ease = x * x * (3 - 2 * x)
    return 1 - (1 - falloff) * ease
  }
}
