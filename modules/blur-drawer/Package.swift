// swift-tools-version: 6.2
import PackageDescription

// Expo's SwiftPM plugin builds this manifest through a symlink to this directory at
// `<app>/ios/build/generated/autolinking/expo/direct/blur-drawer`. The relative
// path to `ExpoModulesCoreHeaders` resolves against that symlink, not against this directory.
let package = Package(
  name: "blur-drawer",
  platforms: [
    .iOS("16.4")
  ],
  products: [
    .library(name: "BlurDrawer", targets: ["BlurDrawer"])
  ],
  dependencies: [
    .package(path: "../ExpoModulesCoreHeaders")
  ],
  targets: [
    .target(
      name: "BlurDrawer",
      dependencies: [
        "BlurDrawerObjC",
        .product(name: "ExpoModulesCoreHeaders", package: "ExpoModulesCoreHeaders")
      ],
      path: "ios",
      exclude: ["BlurDrawer.podspec", "BlurDrawerObjC"]
    ),
    .target(
      name: "BlurDrawerObjC",
      dependencies: [
        .product(name: "ExpoModulesCoreHeaders", package: "ExpoModulesCoreHeaders")
      ],
      path: "ios/BlurDrawerObjC",
      publicHeadersPath: "include"
    )
  ],
  swiftLanguageModes: [.v5]
)
