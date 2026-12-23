import { useEffect, useRef, useState } from 'react';
import { useScene } from '../three/SceneProvider.jsx';

/**
 * An empty box that a 3D model is drawn into.
 *   model   a name from src/three/formations.js
 *   labels  text pinned to points on the model
 *   hint    text under the model, replaced by the name of the block pointed at
 * It is hidden from screen readers, because the text beside it says the same.
 */
export default function Stage({ model, labels = [], hint }) {
  const box = useRef(null);
  const [picked, setPicked] = useState(null);
  const { addStage } = useScene();
  useEffect(() => addStage({ el: box.current, model, onPick: setPicked }), [addStage, model]);

  return (
    <div className="stage" ref={box} aria-hidden="true">
      {labels.map(text => <span className="tag" key={text}>{text}</span>)}
      {hint && <p className="read">{picked || hint}</p>}
    </div>
  );
}
