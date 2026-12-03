<?php

namespace App\Mail;

use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;

class VerificationCode extends Mailable
{
    public function __construct(public string $code, public int $minutes, string $locale = 'en')
    {
        $this->locale($locale);
    }

    public function envelope(): Envelope
    {
        return new Envelope(subject: __('mail.verification.subject', ['code' => $this->code], $this->locale));
    }

    public function content(): Content
    {
        return new Content(view: 'mail.verification-code');
    }
}
