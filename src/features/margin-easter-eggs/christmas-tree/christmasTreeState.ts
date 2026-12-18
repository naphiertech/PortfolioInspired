export type TreeLightMode = "twinkle" | "steady" | "off";

export interface ChristmasTreeState {
  lightMode: TreeLightMode;
  giftBounceNonce: number;
  lastGiftIndex: number | null;
}

export type ChristmasTreeEvent =
  | { type: "CYCLE_LIGHTS" }
  | { type: "CLICK_GIFT"; giftIndex?: number };

export const INITIAL_CHRISTMAS_TREE_STATE: ChristmasTreeState = {
  lightMode: "twinkle",
  giftBounceNonce: 0,
  lastGiftIndex: null,
};

const LIGHT_MODE_CYCLE: Record<TreeLightMode, TreeLightMode> = {
  twinkle: "steady",
  steady: "off",
  off: "twinkle",
};

/**
 * Pure state reducer for the interactive pixel-art Christmas tree & presents.
 */
export function christmasTreeReducer(
  state: ChristmasTreeState,
  event: ChristmasTreeEvent
): ChristmasTreeState {
  switch (event.type) {
    case "CYCLE_LIGHTS":
      return {
        ...state,
        lightMode: LIGHT_MODE_CYCLE[state.lightMode],
      };

    case "CLICK_GIFT": {
      const nextIndex =
        typeof event.giftIndex === "number"
          ? event.giftIndex
          : state.lastGiftIndex === null
            ? 0
            : (state.lastGiftIndex + 1) % 3;
      return {
        ...state,
        giftBounceNonce: state.giftBounceNonce + 1,
        lastGiftIndex: nextIndex,
      };
    }

    default:
      return state;
  }
}
