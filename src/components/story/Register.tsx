import { slip } from './interference';

// All coordinates inside the filter are fractions of the CURRENT object.
// Only the passing band is recombined. Flat fills remain the same colour;
// red and cyan can separate only along an edge in the live source.
export function Register({
  id,
  phase,
  focus = 0.46,
  center = 0.5,
  span = 0.45,
  strength = 1,
}: {
  id: string;
  phase: number;
  focus?: number;
  center?: number;
  span?: number;
  strength?: number;
}) {
  const strengthAtTime = slip(phase);
  const offset = strengthAtTime * 0.009 * strength;
  const x = Math.max(0.01, Math.min(0.99 - span, center - span / 2));
  const y = Math.min(0.81, Math.max(0.04, focus - 0.1 + 0.14 * phase));
  const band = 0.115;
  const opacity = 0.79 * Math.min(1, Math.abs(strengthAtTime) * 2.4);
  return (
    <svg className='ink-defs' width='0' height='0' aria-hidden='true' focusable='false'>
      <defs>
        <filter
          id={id}
          x={0}
          y={0}
          width={1}
          height={1}
          primitiveUnits='objectBoundingBox'
          colorInterpolationFilters='sRGB'
        >
          <feOffset in='SourceGraphic' dx={offset} dy={offset * 0.1} result='lead' />
          <feOffset in='SourceGraphic' dx={-offset * 0.72} dy={-offset * 0.22} result='lag' />
          <feColorMatrix
            in='lead'
            values='1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0'
            result='red'
          />
          <feColorMatrix
            in='lag'
            values='0 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0'
            result='cyan'
          />
          <feBlend in='red' in2='cyan' mode='screen' result='inks' />
          <feComponentTransfer in='inks' result='trails'>
            <feFuncA type='linear' slope={opacity} />
          </feComponentTransfer>
          <feOffset
            in='trails'
            x={x}
            width={span}
            y={y}
            height={band}
            dx={offset * 0.35}
            result='band'
          />
          <feOffset
            in='trails'
            x={x + 0.08 * span}
            width={span * 0.75}
            y={y + 0.137}
            height={0.019}
            dx={-offset * 1.54}
            result='hairline'
          />
          <feMerge>
            <feMergeNode in='SourceGraphic' />
            <feMergeNode in='band' />
            <feMergeNode in='hairline' />
          </feMerge>
        </filter>
      </defs>
    </svg>
  );
}
