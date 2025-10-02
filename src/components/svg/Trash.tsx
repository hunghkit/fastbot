import * as React from 'react';
import Svg, {Path, Defs, LinearGradient, Stop} from 'react-native-svg';
import {scaleH} from '../../utils/dimensions';
const Trash = () => (
  <Svg
    width={28 * scaleH}
    height={28 * scaleH}
    viewBox="0 0 28 28"
    fill="none"
    preserveAspectRatio="none">
    <Path
      d="M17.8753 26.5413H9.54199C7.33285 26.5413 5.54199 24.7505 5.54199 22.5413V6.70801H21.8753V22.5413C21.8753 24.7505 20.0845 26.5413 17.8753 26.5413Z"
      fill="url(#paint0_linear_729_9767)"
    />
    <Path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M16.042 11.666C16.5252 11.666 16.917 12.0578 16.917 12.541L16.917 19.541C16.917 20.0243 16.5252 20.416 16.042 20.416C15.5587 20.416 15.167 20.0243 15.167 19.541L15.167 12.541C15.167 12.0578 15.5587 11.666 16.042 11.666Z"
      fill="#28303F"
    />
    <Path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M11.375 11.666C11.8582 11.666 12.25 12.0578 12.25 12.541L12.25 19.541C12.25 20.0243 11.8582 20.416 11.375 20.416C10.8918 20.416 10.5 20.0243 10.5 19.541L10.5 12.541C10.5 12.0578 10.8918 11.666 11.375 11.666Z"
      fill="#28303F"
    />
    <Path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M9.95443 3.76168C10.5495 2.86912 11.5512 2.33301 12.6239 2.33301H14.7931C15.8658 2.33301 16.8675 2.86912 17.4626 3.76168L18.8434 5.83301H24.2085C24.6917 5.83301 25.0835 6.22476 25.0835 6.70801C25.0835 7.19126 24.6917 7.58301 24.2085 7.58301H3.2085C2.72525 7.58301 2.3335 7.19126 2.3335 6.70801C2.3335 6.22476 2.72525 5.83301 3.2085 5.83301H8.57354L9.95443 3.76168Z"
      fill="#00FF95"
    />
    <Defs>
      <LinearGradient
        id="paint0_linear_729_9767"
        x1={5.53818}
        y1={16.6299}
        x2={21.8728}
        y2={16.6299}
        gradientUnits="userSpaceOnUse">
        <Stop stopColor="#00FF95" />
        <Stop offset={1} stopColor="#338F69" />
      </LinearGradient>
    </Defs>
  </Svg>
);
export default Trash;
