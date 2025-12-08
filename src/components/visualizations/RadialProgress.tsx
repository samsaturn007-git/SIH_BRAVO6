import { motion } from 'framer-motion';

interface RadialProgressProps {
  value: number;
  max: number;
  size?: number;
  strokeWidth?: number;
  color: string;
  label: string;
  unit: string;
  showValue?: boolean;
}

export function RadialProgress({
  value,
  max,
  size = 120,
  strokeWidth = 8,
  color,
  label,
  unit,
  showValue = true
}: RadialProgressProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const percentage = Math.min((value / max) * 100, 100);
  const offset = circumference - (percentage / 100) * circumference;

  return (
    <div className="relative flex flex-col items-center">
      <svg width={size} height={size} className="transform -rotate-90">
        {/* Background circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="rgba(148, 163, 184, 0.1)"
          strokeWidth={strokeWidth}
          fill="none"
        />
        
        {/* Progress circle */}
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color}
          strokeWidth={strokeWidth}
          fill="none"
          strokeLinecap="round"
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1, ease: 'easeOut' }}
          style={{
            strokeDasharray: circumference,
            filter: `drop-shadow(0 0 8px ${color}80)`
          }}
        />

        {/* Center value */}
        {showValue && (
          <text
            x={size / 2}
            y={size / 2}
            textAnchor="middle"
            dominantBaseline="middle"
            className="transform rotate-90"
            style={{ transformOrigin: 'center' }}
          >
            <tspan
              className="font-bold fill-white"
              fontSize={size / 5}
            >
              {value.toFixed(0)}
            </tspan>
            <tspan
              className="fill-gray-400"
              fontSize={size / 8}
              dy={size / 8}
            >
              {unit}
            </tspan>
          </text>
        )}
      </svg>

      <div className="mt-2 text-center">
        <p className="text-xs text-gray-400 font-medium">{label}</p>
        <p className="text-xs text-gray-500">{percentage.toFixed(0)}%</p>
      </div>
    </div>
  );
}
