<?php

namespace App\Mail;

use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;

/** One important notification; the text is already rendered in the recipient's language by NotificationMailer. */
class NotificationMail extends Mailable
{
    public function __construct(public string $heading, public string $line, public string $url, string $locale)
    {
        $this->locale($locale);
    }

    public function envelope(): Envelope
    {
        return new Envelope(subject: $this->heading);
    }

    public function content(): Content
    {
        return new Content(view: 'mail.notification');
    }
}
