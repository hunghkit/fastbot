import * as React from 'react';
import Svg, {G, Circle, Defs} from 'react-native-svg';
import {scaleH} from '../../utils/dimensions';
/* SVGR has dropped some elements not supported by react-native-svg: filter */
const Logo = () => (
  <Svg
    preserveAspectRatio="none"
    width={32 * scaleH}
    height={32 * scaleH}
    viewBox="0 0 32 32"
    fill="none">
    <G filter="url(#filter0_d_277_760)">
      <Circle cx={16} cy={12} r={12} fill="#6FAC92" />
      <Circle cx={16} cy={12} r={11.5} stroke="white" />
    </G>
    <Defs></Defs>
  </Svg>
);
export default Logo;
