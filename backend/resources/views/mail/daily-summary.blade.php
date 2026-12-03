<p><strong>{{ __('mail.summary.heading') }}</strong></p>
<ul>
@foreach ($items as $item)
    <li>{{ $item['line'] }} <a href="{{ $item['url'] }}">{{ __('mail.summary.open') }}</a></li>
@endforeach
</ul>
