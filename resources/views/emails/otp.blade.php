<x-mail::message>
# Welcome to Fitness Tracker

Your OTP (One-Time Password) for email verification:

<x-mail::panel>
**{{ $code }}**
</x-mail::panel>

This code will expire in **5 minutes**.

Do not share this code with anyone. If you didn't request this code, please ignore this email.

Thanks,<br>
{{ config('app.name') }}
</x-mail::message>
