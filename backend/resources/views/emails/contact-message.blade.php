<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <title>New Contact Message</title>
</head>
<body style="font-family: sans-serif; color: #18181b; line-height: 1.5;">
    <h2>New portfolio inquiry</h2>
    <p><strong>From:</strong> {{ $contactMessage->name }} ({{ $contactMessage->email }})</p>
    @if ($contactMessage->subject)
        <p><strong>Subject:</strong> {{ $contactMessage->subject }}</p>
    @endif
    <hr style="border: 0; border-top: 1px solid #e4e4e7; margin: 16px 0;">
    <p style="white-space: pre-line;">{{ $contactMessage->message }}</p>
</body>
</html>
