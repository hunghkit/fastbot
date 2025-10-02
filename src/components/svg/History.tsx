import * as React from 'react';
import Svg, {Path, Defs, LinearGradient, Stop} from 'react-native-svg';
import {scaleH} from '../../utils/dimensions';
const History = () => (
  <Svg
    width={32 * scaleH}
    height={32 * scaleH}
    viewBox="0 0 32 32"
    fill="none"
    preserveAspectRatio="">
    <Path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M7.5 2C6.11929 2 5 3.11929 5 4.5V27.5C5 28.8807 6.11929 30 7.5 30H24.5C25.8807 30 27 28.8807 27 27.5V17C27 14.2386 24.7614 12 22 12H19.5C18.1193 12 17 10.8807 17 9.5V7C17 4.23858 14.7614 2 12 2H7.5ZM10 20C10 19.4477 10.4477 19 11 19H21C21.5523 19 22 19.4477 22 20C22 20.5523 21.5523 21 21 21H11C10.4477 21 10 20.5523 10 20ZM11 23C10.4477 23 10 23.4477 10 24C10 24.5523 10.4477 25 11 25H16C16.5523 25 17 24.5523 17 24C17 23.4477 16.5523 23 16 23H11Z"
      fill="#475B52"
    />
    <Path
      d="M17.2949 2.42121C18.3573 3.64864 19 5.24926 19 7V9.5C19 9.77614 19.2239 10 19.5 10H22C23.7507 10 25.3514 10.6427 26.5788 11.7051C25.395 7.17317 21.8268 3.60503 17.2949 2.42121Z"
      fill="#475B52"
    />
  </Svg>
);
export default History;
