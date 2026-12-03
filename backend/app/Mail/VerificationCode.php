<?php

namespace App\Mail;

use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;

class VerificationCode extends Mailable
{
    public function __construct(public string $code, public int $minutes)
    {
    }

    public function envelope(): Envelope
    {
        return new Envelope(subject: "Kode verifikasi Kantong Ajaib: {$this->code}");
    }

    public function content(): Content
    {
        return new Content(htmlString: '<p>Kode verifikasi emailmu:</p>'
            .'<p style="font-size:28px;font-weight:700;letter-spacing:6px">'.e($this->code).'</p>'
            ."<p>Kode berlaku {$this->minutes} menit. Abaikan email ini bila kamu tidak mendaftar.</p>");
    }
}
