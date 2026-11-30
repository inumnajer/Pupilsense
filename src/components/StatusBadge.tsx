import React from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Clock,
  HeartHandshake,
  MinusCircle,
} from 'lucide-react';
import { GapLevel, GapStatus } from '../types/pupilsense';

export const GapLevelBadge: React.FC<{ level: GapLevel }> = ({ level }) => {
  if (level === 'Critical Gap') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-700 whitespace-nowrap">
        <AlertTriangle className="w-3.5 h-3.5 text-red-600 shrink-0" />
        Critical Gap
      </span>
    );
  }
  if (level === 'Needs Support') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-700 whitespace-nowrap">
        <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
        Needs Support
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 whitespace-nowrap">
      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
      Stable
    </span>
  );
};

export const GapStatusBadge: React.FC<{ status: GapStatus }> = ({ status }) => {
  switch (status) {
    case 'Pending Review':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 whitespace-nowrap">
          <Clock className="w-3.5 h-3.5 text-slate-500 shrink-0" />
          Pending Review
        </span>
      );
    case 'Intervention Active':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-blue-700 whitespace-nowrap">
          <HeartHandshake className="w-3.5 h-3.5 text-blue-600 shrink-0" />
          Intervention Active
        </span>
      );
    case 'Resolved':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 whitespace-nowrap">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
          Resolved
        </span>
      );
    case 'Dismissed':
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 whitespace-nowrap">
          <MinusCircle className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          Dismissed
        </span>
      );
  }
};
