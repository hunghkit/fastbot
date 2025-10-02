import * as React from 'react';
import Svg, {Path, Circle} from 'react-native-svg';
import {scaleH} from '../../utils/dimensions';
const Warning = () => (
  <Svg width={48 * scaleH} height={49 * scaleH} viewBox="0 0 48 49" fill="none">
    <Path
      d="M0 24.2725C0 11.0473 10.7212 0.326172 23.9464 0.326172V0.326172C37.1716 0.326172 47.8927 11.0473 47.8927 24.2725V24.2725C47.8927 37.4977 37.1716 48.2189 23.9464 48.2189V48.2189C10.7212 48.2189 0 37.4977 0 24.2725V24.2725Z"
      fill="#EB2D4B"
    />
    <Path
      d="M24.8019 28.8412L26.5944 13.4764C26.8104 11.6253 25.3637 10 23.5 10C21.6363 10 20.1896 11.6253 20.4056 13.4764L22.1981 28.8412C22.2752 29.5018 22.8349 30 23.5 30C24.1651 30 24.7248 29.5018 24.8019 28.8412Z"
      fill="white"
    />
    <Circle cx={23.5} cy={35.5} r={2.5} fill="white" />
  </Svg>
);
export default Warning;
