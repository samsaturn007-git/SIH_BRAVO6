import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { TrendingUp, TrendingDown, Minus, AlertTriangle, CheckCircle, AlertCircle } from 'lucide-react';

interface MetricData {
    current: number;
    previous: number;
    unit: string;
    label: string;
}

interface EnhancedMetricCardProps {
    title: string;
    icon: React.ReactNode;
    data: MetricData;
    thresholds?: {
        good: number;
        moderate: number;
        poor: number;
    };
    className?: string;
    children?: React.ReactNode;
}

const getMetricStatus = (value: number, thresholds?: { good: number; moderate: number; poor: number }) => {
    if (!thresholds) return { status: 'neutral', color: 'bg-gray-100 text-gray-700', icon: Minus };

    if (value <= thresholds.good) {
        return { status: 'good', color: 'bg-green-100 text-green-700', icon: CheckCircle };
    } else if (value <= thresholds.moderate) {
        return { status: 'moderate', color: 'bg-yellow-100 text-yellow-700', icon: AlertCircle };
    } else {
        return { status: 'poor', color: 'bg-red-100 text-red-700', icon: AlertTriangle };
    }
};

const getTrendInfo = (current: number, previous: number) => {
    const change = current - previous;
    const percentChange = previous !== 0 ? (change / previous) * 100 : 0;

    if (Math.abs(percentChange) < 1) {
        return {
            trend: 'stable',
            icon: Minus,
            color: 'text-gray-500',
            value: '0%',
            description: 'No significant change'
        };
    } else if (change > 0) {
        return {
            trend: 'up',
            icon: TrendingUp,
            color: 'text-red-500',
            value: `+${Math.abs(percentChange).toFixed(1)}%`,
            description: 'Increased from previous'
        };
    } else {
        return {
            trend: 'down',
            icon: TrendingDown,
            color: 'text-green-500',
            value: `-${Math.abs(percentChange).toFixed(1)}%`,
            description: 'Decreased from previous'
        };
    }
};

export function EnhancedMetricCard({
    title,
    icon,
    data,
    thresholds,
    className,
    children
}: EnhancedMetricCardProps) {
    const status = getMetricStatus(data.current, thresholds);
    const trend = getTrendInfo(data.current, data.previous);
    const TrendIcon = trend.icon;
    const StatusIcon = status.icon;

    return (
        <Card className={cn(
            "relative overflow-hidden transition-all duration-500 hover:shadow-2xl hover:scale-[1.02]",
            "bg-white/20 dark:bg-gray-800/20 backdrop-blur-xl backdrop-filter",
            "border border-white/30 dark:border-gray-700/30 shadow-lg",
            "before:absolute before:inset-0 before:bg-gradient-to-br before:from-white/10 before:to-transparent before:pointer-events-none",
            "after:absolute after:inset-0 after:bg-gradient-to-tl after:from-blue-500/5 after:via-purple-500/5 after:to-pink-500/5 after:pointer-events-none",
            className
        )}>
            {/* Liquid Glass Background */}
            <div className="absolute inset-0 opacity-30">
                <div className="absolute inset-0 bg-gradient-to-br from-cyan-400/20 via-blue-500/20 to-purple-600/20 animate-pulse" />
                <div className="absolute top-0 left-0 w-32 h-32 bg-gradient-radial from-white/20 to-transparent rounded-full blur-xl" />
                <div className="absolute bottom-0 right-0 w-24 h-24 bg-gradient-radial from-blue-400/20 to-transparent rounded-full blur-lg" />
            </div>

            <CardHeader className="pb-3 relative z-10">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="p-2 rounded-xl bg-white/20 dark:bg-gray-800/20 backdrop-blur-sm border border-white/30 dark:border-gray-700/30 text-indigo-600 dark:text-indigo-400 shadow-lg">
                            {icon}
                        </div>
                        <div>
                            <CardTitle className="text-sm font-medium text-gray-600 dark:text-gray-300">
                                {title}
                            </CardTitle>
                        </div>
                    </div>

                    {/* Status Badge */}
                    <Badge className={cn(
                        "text-xs font-medium backdrop-blur-sm border border-white/30 shadow-lg",
                        status.color
                    )}>
                        <StatusIcon className="w-3 h-3 mr-1" />
                        {status.status}
                    </Badge>
                </div>
            </CardHeader>

            <CardContent className="pt-0 relative z-10">
                {/* Main Value */}
                <div className="flex items-baseline gap-2 mb-3">
                    <span className="text-3xl font-bold text-gray-900 dark:text-white drop-shadow-sm">
                        {data.current.toFixed(1)}
                    </span>
                    <span className="text-sm font-medium text-gray-600 dark:text-gray-300">
                        {data.unit}
                    </span>
                </div>

                {/* Trend Indicator */}
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2">
                        <TrendIcon className={cn("w-4 h-4", trend.color)} />
                        <span className={cn("text-sm font-medium", trend.color)}>
                            {trend.value}
                        </span>
                        <span className="text-xs text-gray-500 dark:text-gray-400">
                            vs previous
                        </span>
                    </div>
                </div>

                {/* Additional Content */}
                {children && (
                    <div className="mt-4 pt-4 border-t border-white/20 dark:border-gray-700/30">
                        {children}
                    </div>
                )}
            </CardContent>
        </Card>
    );
}