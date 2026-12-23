import Stage from './Stage.jsx';

/**
 * The layout every section shares: a 3D stage on one side, text on the other.
 *   ground  colour class: yellow, white, blue, red or ink
 *   flip    true puts the stage on the left
 *   stage   props for <Stage>
 */
export default function Section({ id, ground, flip, stage, labelledBy, children }) {
  return (
    <section id={id} className={ground} aria-labelledby={labelledBy}>
      <div className={flip ? 'wrap flip' : 'wrap'}>
        <Stage {...stage} />
        <div className="copy">{children}</div>
      </div>
    </section>
  );
}
