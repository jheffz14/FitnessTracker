<?php

namespace App\Services;

use App\Mail\OtpMail;
use App\Models\OTP;
use Carbon\Carbon;
use Illuminate\Support\Facades\Mail;

class OtpService
{
    private const OTP_LENGTH = 6;

    private const OTP_EXPIRY_MINUTES = 5;

    private const MAX_ATTEMPTS = 5;

    /**
     * Generate and send OTP to email
     */
    public function generateAndSend(string $email): array
    {
        // Generate 6-digit OTP
        $code = str_pad(random_int(0, 999999), self::OTP_LENGTH, '0', STR_PAD_LEFT);

        // Delete any existing OTP for this email
        OTP::where('email', $email)->delete();

        // Create new OTP record
        $otp = OTP::create([
            'email' => $email,
            'code' => $code,
            'expires_at' => Carbon::now()->addMinutes(self::OTP_EXPIRY_MINUTES),
            'verified' => false,
            'attempts' => 0,
        ]);

        // Send OTP via email
        try {
            \Log::info('Sending OTP to ' . $email . ' with code ' . $code);
            Mail::to($email)->send(new OtpMail($code));
            \Log::info('OTP sent successfully to ' . $email);

            return [
                'success' => true,
                'message' => 'OTP sent to your email',
            ];
        } catch (\Exception $e) {
            // Delete the OTP if email sending fails
            $otp->delete();
            \Log::error('Failed to send OTP: ' . $e->getMessage(), ['exception' => $e]);

            return [
                'success' => false,
                'message' => 'Failed to send OTP. Please try again.',
                'error' => $e->getMessage(),
            ];
        }
    }

    /**
     * Verify OTP code
     */
    public function verify(string $email, string $code): array
    {
        $otp = OTP::where('email', $email)->first();

        // OTP not found
        if (! $otp) {
            return [
                'success' => false,
                'message' => 'OTP not found. Please request a new one.',
            ];
        }

        // Too many attempts
        if ($otp->attempts >= self::MAX_ATTEMPTS) {
            $otp->delete();

            return [
                'success' => false,
                'message' => 'Too many incorrect attempts. Please request a new OTP.',
            ];
        }

        // OTP expired
        if ($otp->isExpired()) {
            $otp->delete();

            return [
                'success' => false,
                'message' => 'OTP has expired. Please request a new one.',
            ];
        }

        // OTP already verified
        if ($otp->verified) {
            return [
                'success' => false,
                'message' => 'OTP already used.',
            ];
        }

        // Code doesn't match
        if ($otp->code !== $code) {
            $otp->increment('attempts');
            $remaining = self::MAX_ATTEMPTS - $otp->attempts;

            return [
                'success' => false,
                'message' => "Invalid OTP. {$remaining} attempts remaining.",
            ];
        }

        // Code is valid
        $otp->update(['verified' => true]);

        return [
            'success' => true,
            'message' => 'OTP verified successfully',
        ];
    }

    /**
     * Check if OTP is verified
     */
    public function isVerified(string $email): bool
    {
        $otp = OTP::where('email', $email)->first();

        return $otp ? $otp->verified : false;
    }

    /**
     * Cleanup expired OTPs (run periodically)
     */
    public function cleanupExpired(): int
    {
        return OTP::where('expires_at', '<', Carbon::now())->delete();
    }
}
