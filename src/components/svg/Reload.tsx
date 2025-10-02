import * as React from 'react';
import Svg, {Path, Defs, LinearGradient, Stop} from 'react-native-svg';
import {scaleH} from '../../utils/dimensions';
const Reload = () => (
  <Svg
    width={20 * scaleH}
    height={20 * scaleH}
    viewBox="0 0 20 20"
    fill="none"
    preserveAspectRatio="none">
    <Path
      d="M18.4035 0.833252V6.15476H15.4324V3.89312H4.65632V6.81995H6.11973L3.05987 12.0971L0 6.81995H1.59645V0.833252H18.4035Z"
      fill="url(#paint0_linear_837_19963)"
    />
    <Path
      d="M1.59645 19.2368L1.59645 13.9153L4.56763 13.9153L4.56763 16.1769L15.3437 16.1769L15.3437 13.2501L13.8803 13.2501L16.9401 7.97296L20 13.2501L18.4035 13.2501L18.4035 19.2368L1.59645 19.2368Z"
      fill="url(#paint1_linear_837_19963)"
    />
    <Defs>
      <LinearGradient
        id="paint0_linear_837_19963"
        x1={18}
        y1={-5.60698e-7}
        x2={-0.500001}
        y2={11}
        gradientUnits="userSpaceOnUse">
        <Stop stopColor="#19432F" />
        <Stop offset={1} stopColor="#00FF95" />
      </LinearGradient>
      <LinearGradient
        id="paint1_linear_837_19963"
        x1={-3.16193e-7}
        y1={21.5}
        x2={20.5}
        y2={5}
        gradientUnits="userSpaceOnUse">
        <Stop offset={0.327477} stopColor="#044123" />
        <Stop offset={1} stopColor="#00FF95" />
      </LinearGradient>
    </Defs>
  </Svg>
);
export default Reload;
