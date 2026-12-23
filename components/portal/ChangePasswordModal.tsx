'use client';

import React, { useState } from 'react';
import { KeyRound, Eye, EyeOff, X, CheckCircle2, AlertCircle } from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';
import { appTranslations } from '@/lib/app-translations';

interface ChangePasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
  clientEmail?: string;
}

export const ChangePasswordModal: React.FC<ChangePasswordModalProps> = ({
  isOpen,
  onClose,
  clientEmail,
}) => {
  const { language } = useLanguage();
  const tp = appTranslations[language].portal;

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  if (!isOpen) return null;

  const handleClose = () => {
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setError(null);
    setSuccess(false);
    setShowCurrent(false);
    setShowNew(false);
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!currentPassword) {
      setError('Please enter your current password.');
      return;
    }

    if (newPassword.trim().length < 6) {
      setError('New password must be at least 6 characters long.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('New password and confirmation do not match.');
      return;
    }

    if (currentPassword === newPassword) {
      setError('New password must be different from your current password.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/portal/password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          currentPassword,
          newPassword: newPassword.trim(),
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Could not update password. Please try again.');
        setIsSubmitting(false);
        return;
      }

      setSuccess(true);
      setIsSubmitting(false);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch {
      setError('Network error while updating your password.');
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={handleClose}
    >
      <div
        className="bg-[#111619] border border-white/10 rounded-xs max-w-md w-full p-6 shadow-2xl space-y-5 text-start"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-white/[0.08] pb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-[#01A8B5]">
              <KeyRound className="w-4 h-4" />
              <span className="text-[11px] font-mono uppercase tracking-wider font-semibold">
                {tp.portalSecurity}
              </span>
            </div>
            <h2 className="font-serif text-xl text-[#F4F7F8] font-normal">
              {tp.changeYourPassword}
            </h2>
            {clientEmail && (
              <p className="text-[11px] font-mono text-[#F4F7F8]/55">{clientEmail}</p>
            )}
          </div>

          <button
            type="button"
            onClick={handleClose}
            className="p-1.5 text-[#F4F7F8]/50 hover:text-white rounded-xs hover:bg-white/5 transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {success ? (
          <div className="space-y-4 py-2">
            <div className="p-4 bg-[#01A8B5]/10 border border-[#01A8B5]/30 rounded-xs flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-[#01A8B5] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-sm font-medium text-white">{tp.passwordUpdated}</p>
                <p className="text-xs text-[#F4F7F8]/70 leading-relaxed">
                  {tp.passwordUpdatedDesc}
                </p>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleClose}
                className="px-4 py-2 rounded-xs bg-[#01A8B5] hover:bg-[#018F9A] text-[#090C0E] text-xs font-semibold transition-colors cursor-pointer"
              >
                {tp.done}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 bg-red-950/40 border-s-2 border-red-500 text-red-300 text-xs rounded-e-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Current Password */}
            <div className="space-y-1.5">
              <label
                htmlFor="portal-current-password"
                className="block text-xs font-medium text-[#F4F7F8]/75"
              >
                {tp.currentPassword}
              </label>
              <div className="relative">
                <input
                  id="portal-current-password"
                  type={showCurrent ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder={tp.currentPasswordPlaceholder}
                  className="w-full bg-[#090C0E] text-white placeholder:text-white/30 border border-white/15 rounded-xs ps-3 pe-10 py-2.5 text-xs focus:outline-none focus:border-[#01A8B5] focus:ring-1 focus:ring-[#01A8B5]"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrent((prev) => !prev)}
                  className="absolute end-2.5 top-1/2 -translate-y-1/2 text-white/45 hover:text-white cursor-pointer"
                  aria-label={showCurrent ? 'Hide current password' : 'Show current password'}
                >
                  {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* New Password */}
            <div className="space-y-1.5">
              <label
                htmlFor="portal-new-password"
                className="block text-xs font-medium text-[#F4F7F8]/75"
              >
                {tp.newPassword}
              </label>
              <div className="relative">
                <input
                  id="portal-new-password"
                  type={showNew ? 'text' : 'password'}
                  required
                  minLength={6}
                  autoComplete="new-password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder={tp.newPasswordPlaceholder}
                  className="w-full bg-[#090C0E] text-white placeholder:text-white/30 border border-white/15 rounded-xs ps-3 pe-10 py-2.5 text-xs focus:outline-none focus:border-[#01A8B5] focus:ring-1 focus:ring-[#01A8B5]"
                />
                <button
                  type="button"
                  onClick={() => setShowNew((prev) => !prev)}
                  className="absolute end-2.5 top-1/2 -translate-y-1/2 text-white/45 hover:text-white cursor-pointer"
                  aria-label={showNew ? 'Hide new password' : 'Show new password'}
                >
                  {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Confirm New Password */}
            <div className="space-y-1.5">
              <label
                htmlFor="portal-confirm-password"
                className="block text-xs font-medium text-[#F4F7F8]/75"
              >
                {tp.confirmNewPassword}
              </label>
              <input
                id="portal-confirm-password"
                type={showNew ? 'text' : 'password'}
                required
                minLength={6}
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder={tp.confirmNewPasswordPlaceholder}
                className="w-full bg-[#090C0E] text-white placeholder:text-white/30 border border-white/15 rounded-xs px-3 py-2.5 text-xs focus:outline-none focus:border-[#01A8B5] focus:ring-1 focus:ring-[#01A8B5]"
              />
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-white/[0.08]">
              <button
                type="button"
                onClick={handleClose}
                disabled={isSubmitting}
                className="px-4 py-2 text-xs text-[#F4F7F8]/60 hover:text-white transition-colors cursor-pointer"
              >
                {tp.cancel}
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-4 py-2 rounded-xs bg-[#01A8B5] hover:bg-[#018F9A] text-[#090C0E] text-xs font-semibold transition-colors disabled:opacity-50 cursor-pointer"
              >
                {isSubmitting ? tp.updating : tp.updatePassword}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
