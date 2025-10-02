import * as React from 'react';
import Svg, {Rect} from 'react-native-svg';
import {scaleH} from '../../utils/dimensions';
const CheckBox = () => (
  <Svg
    preserveAspectRatio="none"
    width={16 * scaleH}
    height={16 * scaleH}
    viewBox="0 0 16 16"
    fill="none">
    <Rect
      x={0.5}
      y={0.5}
      width={15}
      height={15}
      rx={4.5}
      fill="white"
      stroke="#D3D3D3"
    />
  </Svg>
);
export default CheckBox;
