<?php

namespace App\Mail;

use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;

/** Ringkasan harian notifikasi biasa; tiap item: ['line' => teks, 'url' => tautan]. */
class DailySummary extends Mailable
{
    /** @param  array<int, array{line: string, url: string}>  $items */
    public function __construct(public array $items, string $locale)
    {
        $this->locale($locale);
    }

    public function envelope(): Envelope
    {
        return new Envelope(subject: __('mail.summary.subject', ['count' => count($this->items)], $this->locale));
    }

    public function content(): Content
    {
        return new Content(view: 'mail.daily-summary');
    }
}
