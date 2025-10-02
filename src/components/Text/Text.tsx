import React, {memo} from 'react';
import {ColorValue, StyleProp, Text, TextProps, TextStyle} from 'react-native';
import {scaleH} from '../../utils/dimensions';

export interface MyTextProps extends TextProps {
  style?: StyleProp<TextStyle>;
  size?: number;
  font?: 'regular' | 'medium' | 'semiBold' | 'bold' | 'extraBold';
  status?: 'basic' | 'body' | 'white' | 'waring' | 'danger';
  children?: any;
  margin?: number;
  marginLeft?: number;
  marginRight?: number;
  marginTop?: number;
  marginBottom?: number;
  marginVertical?: number;
  marginHorizontal?: number;
  opacity?: number;
  maxWidth?: number;
  lineHeight?: number;
  uppercase?: boolean;
  lowercase?: boolean;
  capitalize?: boolean;
  none?: boolean;
  left?: boolean;
  right?: boolean;
  center?: boolean;
  justify?: boolean;
  underline?: boolean;
  bold?: boolean;
  italic?: boolean;
  color?: ColorValue | undefined;
}
/**
 medium ~ Weight = 500
 * semiBold ~ Weight = 600
 * bold ~ Weight = 700
 * extraBold ~ Weig *ht = 800
 */

const getFontFamily = (
  font: 'regular' | 'medium' | 'semiBold' | 'bold' | 'extraBold',
) => {
  switch (font) {
    case 'medium':
      return 'Inter-Medium';
    case 'regular':
      return 'Inter-Regular';
    case 'semiBold':
      return 'Inter-SemiBold';
    case 'bold':
      return 'Inter-Bold';
    case 'extraBold':
      return 'Inter-ExtraBold';
    default:
      return 'Inter-Medium';
  }
};

export default memo(
  ({
    marginLeft,
    marginRight,
    marginTop,
    marginBottom,
    marginVertical,
    marginHorizontal,
    opacity,
    uppercase,
    lowercase,
    capitalize,
    none,
    left,
    right,
    center,
    justify,
    underline,
    bold,
    italic,
    size = 18,
    lineHeight,
    font = 'medium',
    status = 'basic',
    children,
    maxWidth,
    style,
    color,
    margin,
    ...rest
  }: MyTextProps) => {
    let textAlign: 'left' | 'center' | 'right' | 'auto' | 'justify' | 'left';

    left
      ? (textAlign = 'left')
      : right
      ? (textAlign = 'right')
      : center
      ? (textAlign = 'center')
      : justify
      ? (textAlign = 'justify')
      : (textAlign = 'left');

    let textTransform: 'uppercase' | 'lowercase' | 'capitalize' | 'none';

    uppercase
      ? (textTransform = 'uppercase')
      : lowercase
      ? (textTransform = 'lowercase')
      : capitalize
      ? (textTransform = 'capitalize')
      : none
      ? (textTransform = 'none')
      : (textTransform = 'none');

    let textDecorationLine:
      | 'none'
      | 'underline'
      | 'line-through'
      | 'underline line-through';
    underline
      ? (textDecorationLine = 'underline')
      : (textDecorationLine = 'none');

    let fontStyle: 'normal' | 'italic';
    italic ? (fontStyle = 'italic') : (fontStyle = 'normal');

    return (
      <Text
        allowFontScaling={false}
        style={[
          {
            margin: margin,
            color: color,
            fontFamily: getFontFamily(font),
            fontSize: size * scaleH,
            lineHeight: lineHeight,
            marginLeft: marginLeft,
            marginRight: marginRight,
            marginTop: marginTop,
            marginBottom: marginBottom,
            marginVertical: marginVertical,
            marginHorizontal: marginHorizontal,
            opacity: opacity,
            textAlign: textAlign,
            maxWidth: maxWidth,
            textTransform: textTransform,
            textDecorationLine: textDecorationLine,
            fontStyle: fontStyle,
          },
          style,
        ]}
        {...rest}>
        {children}
      </Text>
    );
  },
);
