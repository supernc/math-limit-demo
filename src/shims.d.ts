declare module 'react-katex' {
  import { FC } from 'react';
  interface Props {
    math: string;
    errorColor?: string;
    renderError?: (error: Error) => React.ReactNode;
  }
  export const InlineMath: FC<Props>;
  export const BlockMath: FC<Props>;
}
