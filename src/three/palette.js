// Block colours. Keep in step with :root in src/styles/base.css.
export const C = {
  yellow: 0xffc414, white: 0xffffff, blue: 0x1d3fd1, red: 0xff4a24, ink: 0x1b1c22,
  teal: 0x0b8f86, sky: 0x9db4ff, navy: 0x122a94, grey: 0xd9d9d6
};
/** The same colour for CSS, e.g. css('blue') is '#1d3fd1'. */
export const css = name => '#' + C[name].toString(16).padStart(6, '0');
