import { motion } from 'framer-motion';
import { useMemo } from 'react';

interface SparklineChartProps {
  data: number[];
  color: string;
  width?: number;
  height?: number;
  showDots?: boolean;
  animate?: boolean;
}

export function SparklineChart({
  data,
  color,
  width = 100,
  height = 40,
  showDots = false,
  animate = true
}: SparklineChartProps) {
  const pathData = useMemo(() => {
    if (data.length < 2) return '';

    const max = Math.max(...data);
    const min = Math.min(...data);
    const range = max - min || 1;

    const points = data.map((value, index) => {
      const x = (index / (data.length - 1)) * width;
      const y = height - ((value - min) / range) * height;
      return { x, y, value };
    });

    const path = points.map((point, index) => {
      if (index === 0) return `M ${point.x} ${point.y}`;
      return `L ${point.x} ${point.y}`;
    }).join(' ');

    return { path, points };
  }, [data, width, height]);

  if (!pathData || data.length < 2) {
    return (
      <div className="flex items-center justify-center" style={{ width, height }}>
        <span className="text-xs text-gray-500">No data</span>
      </div>
    );
  }

  return (
    <svg width={width} height={height} className="overflow-visible">
      {/* Gradient definition */}
      <defs>
        <linearGradient id={`gradient-${color}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0.05" />
        </linearGradient>
      </defs>

      {/* Area under curve */}
      <motion.path
        d={`${pathData.path} L ${width} ${height} L 0 ${height} Z`}
        fill={`url(#gradient-${color})`}
        initial={{ opacity: 0 }}
        animate={{ opacity: animate ? 1 : 1 }}
        transition={{ duration: 0.5 }}
      />

      {/* Line */}
      <motion.path
        d={pathData.path}
        stroke={color}
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: animate ? 1 : 1 }}
        transition={{ duration: 1, ease: 'easeInOut' }}
        style={{
          filter: `drop-shadow(0 0 4px ${color}80)`
        }}
      />

      {/* Dots at data points */}
      {showDots && pathData.points.map((point, index) => (
        <motion.circle
          key={index}
          cx={point.x}
          cy={point.y}
          r="3"
          fill={color}
          initial={{ scale: 0 }}
          animate={{ scale: animate ? 1 : 1 }}
          transition={{ duration: 0.3, delay: index * 0.05 }}
          style={{
            filter: `drop-shadow(0 0 4px ${color})`
          }}
        />
      ))}
    </svg>
  );
}
