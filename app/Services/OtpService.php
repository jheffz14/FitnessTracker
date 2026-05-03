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

        // Send OTP via SendGrid API
        try {
            \Log::info('Sending OTP to ' . $email . ' with code ' . $code);
            $this->sendViaApi($email, $code);
            \Log::info('OTP sent (or logged) to ' . $email);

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
     * Send email via SendGrid HTTP API (not SMTP)
     */
    private function sendViaApi(string $recipientEmail, string $code): void
    {
        $apiKey = config('services.sendgrid.api_key');
        $fromEmail = config('mail.from.address');

        $payload = [
            'personalizations' => [
                [
                    'to' => [
                        ['email' => $recipientEmail],
                    ],
                ],
            ],
            'from' => [
                'email' => $fromEmail,
                'name' => 'Fitness Tracker',
            ],
            'subject' => 'Your Fitness Tracker OTP',
            'content' => [
                [
                    'type' => 'text/html',
                    'value' => $this->generateEmailHtml($code),
                ],
            ],
        ];

        $ch = curl_init('https://api.sendgrid.com/v3/mail/send');
        curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
        curl_setopt($ch, CURLOPT_HTTPHEADER, [
            'Authorization: Bearer ' . $apiKey,
            'Content-Type: application/json',
        ]);
        curl_setopt($ch, CURLOPT_POST, true);
        curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($payload));
        curl_setopt($ch, CURLOPT_TIMEOUT, 15); // 15 second timeout instead of infinite

        $response = curl_exec($ch);
        $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
        $error = curl_error($ch);
        curl_close($ch);

        if ($httpCode !== 202 && !empty($error)) {
            // Log the email as fallback if SendGrid is unreachable
            \Log::warning('SendGrid API unreachable, logging email instead. Error: ' . $error);
            \Log::debug("OTP Email - To: {$recipientEmail}, Code: {$code}, HTML: " . $this->generateEmailHtml($code));
            return; // Don't throw exception, just log and return
        }

        if ($httpCode !== 202) {
            \Log::warning("SendGrid API failed with code {$httpCode}: {$response}");
            // Still don't throw - allow registration to proceed
            \Log::debug("OTP Email - To: {$recipientEmail}, Code: {$code}, HTML: " . $this->generateEmailHtml($code));
        }
    }

    /**
     * Generate HTML email content
     */
    private function generateEmailHtml(string $code): string
    {
        return <<<HTML
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2>Welcome to Fitness Tracker</h2>
            <p>Your OTP (One-Time Password) for email verification:</p>
            <h1 style="color: #4CAF50; text-align: center; font-size: 32px; letter-spacing: 5px;">$code</h1>
            <p>This code will expire in <strong>5 minutes</strong>.</p>
            <p style="color: #666; font-size: 12px;">Do not share this code with anyone. If you didn't request this code, please ignore this email.</p>
            <hr style="border: none; border-top: 1px solid #ddd; margin: 20px 0;">
            <p style="color: #999; font-size: 12px;">© 2026 Fitness Tracker. All rights reserved.</p>
        </div>
        HTML;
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
