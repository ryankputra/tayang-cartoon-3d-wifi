// The template's only composition. Register each new video next to it (see STYLE.md).
import React from "react";
import { Composition } from "remotion";
import { BridgeShort, BRIDGE_FRAMES } from "./videos/bridge/Bridge";
import { WifiShort, WIFI_FRAMES } from "./videos/wifi/Wifi";

export const Root: React.FC = () => (
  <>
    <Composition id="BridgeShort" component={BridgeShort} durationInFrames={BRIDGE_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="WifiShort" component={WifiShort} durationInFrames={WIFI_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
