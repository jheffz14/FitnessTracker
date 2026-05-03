<?php

namespace Tests\Feature;

use App\Models\OTP;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class OtpRegistrationTest extends TestCase
{
    use RefreshDatabase;
    public function test_registration_generates_and_sends_otp(): void
    {
        $response = $this->postJson('/api/register', [
            'name' => 'Test User',
            'email' => 'test@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'gender' => 'male',
        ]);

        $response->assertStatus(200);
        $response->assertJson(['success' => true]);
        $response->assertJson(['message' => 'OTP sent to your email']);

        // Verify OTP was created in database
        $this->assertDatabaseHas('otps', [
            'email' => 'test@example.com',
            'verified' => false,
        ]);
    }

    public function test_otp_verification_creates_user(): void
    {
        // First register
        $this->postJson('/api/register', [
            'name' => 'Test User',
            'email' => 'test@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'gender' => 'male',
        ]);

        // Get the OTP code from database
        $otp = OTP::where('email', 'test@example.com')->first();
        $code = $otp->code;

        // Verify OTP
        $response = $this->postJson('/api/verify-otp', [
            'email' => 'test@example.com',
            'code' => $code,
        ]);

        $response->assertStatus(201);
        $response->assertJson(['success' => true]);
        $response->assertJson(['message' => 'Account created successfully']);
        $response->assertJsonStructure(['token']);

        // Verify user was created
        $this->assertDatabaseHas('users', [
            'email' => 'test@example.com',
            'name' => 'Test User',
        ]);

        // Verify OTP was marked as verified
        $this->assertDatabaseHas('otps', [
            'email' => 'test@example.com',
            'verified' => true,
        ]);
    }

    public function test_invalid_otp_code_fails(): void
    {
        // Register first
        $this->postJson('/api/register', [
            'name' => 'Test User',
            'email' => 'test@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'gender' => 'male',
        ]);

        // Try with wrong code
        $response = $this->postJson('/api/verify-otp', [
            'email' => 'test@example.com',
            'code' => '000000',
        ]);

        $response->assertStatus(400);
        $response->assertJson(['success' => false]);
        $response->assertJsonFragment(['message' => 'Invalid OTP. 4 attempts remaining.']);

        // User should NOT be created
        $this->assertDatabaseMissing('users', [
            'email' => 'test@example.com',
        ]);
    }

    public function test_otp_expiration(): void
    {
        // Register
        $this->postJson('/api/register', [
            'name' => 'Test User',
            'email' => 'test@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'gender' => 'male',
        ]);

        // Manually expire the OTP
        OTP::where('email', 'test@example.com')->update([
            'expires_at' => now()->subMinutes(1),
        ]);

        $otp = OTP::where('email', 'test@example.com')->first();

        // Try to verify expired OTP
        $response = $this->postJson('/api/verify-otp', [
            'email' => 'test@example.com',
            'code' => $otp->code,
        ]);

        $response->assertStatus(400);
        $response->assertJson(['success' => false]);
        $response->assertJsonFragment(['message' => 'OTP has expired. Please request a new one.']);
    }
}
