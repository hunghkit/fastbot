import * as React from 'react';
import Svg, {Path} from 'react-native-svg';
import {scaleH, scaleW} from '../../utils/dimensions';
const ShowPassword = () => (
  <Svg
    preserveAspectRatio="none"
    width={18 * scaleW}
    height={14 * scaleH}
    viewBox="0 0 18 14"
    fill="none">
    <Path
      d="M9 9.5C10.3807 9.5 11.5 8.38071 11.5 7C11.5 5.61929 10.3807 4.5 9 4.5C7.61929 4.5 6.5 5.61929 6.5 7C6.5 8.38071 7.61929 9.5 9 9.5Z"
      fill="#00FF95"
    />
    <Path
      fillRule="evenodd"
      clipRule="evenodd"
      d="M0.102842 6.53891C1.34222 2.81309 4.85659 0.125 9.00043 0.125C13.1423 0.125 16.6554 2.8106 17.8963 6.53371C17.9966 6.8346 17.9967 7.16015 17.8966 7.46109C16.6572 11.1869 13.1428 13.875 8.99897 13.875C4.85706 13.875 1.34403 11.1894 0.103115 7.46629C0.00283086 7.16541 0.00273542 6.83986 0.102842 6.53891ZM13.375 7C13.375 9.41625 11.4162 11.375 9 11.375C6.58375 11.375 4.625 9.41625 4.625 7C4.625 4.58375 6.58375 2.625 9 2.625C11.4162 2.625 13.375 4.58375 13.375 7Z"
      fill="#00FF95"
    />
  </Svg>
);
export default ShowPassword;
