import { Image } from "expo-image";

const illustrations = {
  success: require("@/assets/images/game/success.png"),
  regret: require("@/assets/images/game/regret.png"),
  shortage: require("@/assets/images/game/shortage.png"),
  timeout: require("@/assets/images/game/timeout.png"),
  checkout: require("@/assets/images/game/checkout.png"),
};

export function Illustration({
  kind,
  size,
}: {
  kind: keyof typeof illustrations;
  size: number;
}) {
  return (
    <Image
      source={illustrations[kind]}
      accessible={false}
      style={{ alignSelf: "center", width: size, height: size }}
    />
  );
}
