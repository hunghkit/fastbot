import * as React from 'react';
import Svg, {Path} from 'react-native-svg';
import {scaleH, scaleW} from '../../utils/dimensions';
const HidePassword = () => (
  <Svg
    preserveAspectRatio="none"
    width={20 * scaleW}
    height={12 * scaleH}
    viewBox="0 0 20 12"
    fill="none">
    <Path
      d="M10 6.83333C6.2082 6.83333 2.96757 4.41446 1.66666 1M10 6.83333C13.7918 6.83333 17.0324 4.41446 18.3333 1M10 6.83333L10 11M5 5.26789L2.05372 8.21416M15 5.26789L17.9463 8.21416"
      stroke="#00FF95"
      strokeWidth={2}
      strokeLinecap="round"
    />
  </Svg>
);
export default HidePassword;
