<?php

namespace App\Mail;

use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;

class KodeVerifikasi extends Mailable
{
    public function __construct(public string $kode, public int $menit)
    {
    }

    public function envelope(): Envelope
    {
        return new Envelope(subject: "Kode verifikasi Kantong Ajaib: {$this->kode}");
    }

    public function content(): Content
    {
        return new Content(htmlString: '<p>Kode verifikasi emailmu:</p>'
            .'<p style="font-size:28px;font-weight:700;letter-spacing:6px">'.e($this->kode).'</p>'
            ."<p>Kode berlaku {$this->menit} menit. Abaikan email ini bila kamu tidak mendaftar.</p>");
    }
}
