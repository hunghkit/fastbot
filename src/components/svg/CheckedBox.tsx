import * as React from 'react';
import Svg, {Rect, Path} from 'react-native-svg';
import {scaleH} from '../../utils/dimensions';
const CheckedBox = () => (
  <Svg
    preserveAspectRatio="none"
    width={16 * scaleH}
    height={16 * scaleH}
    viewBox="0 0 16 16"
    fill="none">
    <Rect width={16} height={16} rx={5} fill="#00FF95" />
    <Path
      d="M12 6L7.18746 11L5 9.18188"
      stroke="#10271D"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);
export default CheckedBox;
