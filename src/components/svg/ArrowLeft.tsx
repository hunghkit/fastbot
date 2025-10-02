import * as React from 'react';
import Svg, {G, Path, Defs, ClipPath, Rect} from 'react-native-svg';
import {scaleH, scaleW} from '../../utils/dimensions';
const ArrowLeft = () => (
  <Svg
    preserveAspectRatio="none"
    width={24 * scaleH}
    height={24 * scaleH}
    viewBox="0 0 24 24"
    fill="none">
    <G clipPath="url(#clip0_243_1965)">
      <Path
        d="M5 12H19"
        stroke="white"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M5 12L11 18"
        stroke="white"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M5 12L11 6"
        stroke="white"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </G>
    <Defs>
      <ClipPath id="clip0_243_1965">
        <Rect width={24} height={24} fill="white" />
      </ClipPath>
    </Defs>
  </Svg>
);
export default ArrowLeft;
