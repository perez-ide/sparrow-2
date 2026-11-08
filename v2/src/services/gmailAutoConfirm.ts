/**
 * Sparrow Backend — Automatic Gmail Forwarding Verification Handler
 *
 * How Gmail's Forwarding Verification Works Under the Hood:
 * ---------------------------------------------------------
 * 1. When a user adds `tunde-4829@track.sparrow.ng` in Gmail Settings -> Forwarding and POP/IMAP
 *    and clicks "Proceed" (Screenshot 6), Google immediately sends a verification email:
 *      From: forwarding-noreply@google.com
 *      To:   tunde-4829@track.sparrow.ng
 *      Subject: (#123456789) Gmail Forwarding Confirmation - Receive Mail from user@gmail.com
 *
 * 2. That email arrives at Sparrow's inbound email webhook (e.g. Cloudflare Email Routing,
 *    Postmark Inbound, or AWS SES) within ~1–2 seconds.
 *
 * 3. Inside the plain-text/HTML body of that email are TWO things:
 *    - A 9-digit confirmation code: `Confirmation code: 123456789`
 *    - A confirmation URL:
 *      `https://mail-settings.google.com/mail/vf-%5BANGjdJ...%5D-xxxxxx`
 *      (or `https://isolated.mail.google.com/mail/vf-...`)
 *
 * 4. Why "clicking the link + clicking Confirm" works without user login:
 *    - Google's `/mail/vf-...` link is self-authenticating via the signed token in the URL
 *      (because forwarding targets are frequently shared inboxes or automated services).
 *    - Step A (GET): Fetching the URL returns a simple HTML page containing a `<form method="post" action="...">`
 *      with a "Confirm" submit button (`<input type="submit" value="Confirm">`).
 *    - Step B (POST): Submitting a POST request to that `<form>`'s `action` URL (including any hidden
 *      input fields) performs the exact same action as a human clicking the "Confirm" button!
 *    - Result: Within ~2 seconds of the user clicking "Proceed" in Gmail, the address is
 *      automatically confirmed in the background. When the user refreshes Gmail (Screenshot 7),
 *      `tunde-4829@track.sparrow.ng` is already verified and active!
 */

export interface InboundEmailPayload {
  from: string
  to: string
  subject: string
  textBody: string
  htmlBody?: string
}

export interface GmailVerificationResult {
  isGmailVerification: boolean
  recipientSparrowAddress: string
  confirmationCode: string | null
  confirmationUrl: string | null
  autoConfirmed: boolean
  error?: string
}

const GMAIL_CONFIRM_URL_REGEX =
  /https:\/\/(?:mail-settings|isolated\.mail|mail)\.google\.com\/mail\/vf-[^\s"<>]+/i

const GMAIL_CONFIRM_CODE_REGEX =
  /(?:\(#(\d{6,12})\)|Confirmation code:\s*(\d{6,12}))/i

/**
 * Detects whether an incoming email to `*@track.sparrow.ng` is a Gmail forwarding
 * confirmation email, extracts the link & code, and automatically loads the link
 * and clicks the "Confirm" button via HTTP GET + form POST.
 */
export async function handleGmailForwardingVerification(
  email: InboundEmailPayload
): Promise<GmailVerificationResult> {
  const combinedText = `${email.subject}\n${email.textBody}\n${email.htmlBody || ''}`
  const isFromGoogle =
    email.from.toLowerCase().includes('forwarding-noreply@google.com') ||
    email.subject.toLowerCase().includes('gmail forwarding confirmation')

  if (!isFromGoogle) {
    return {
      isGmailVerification: false,
      recipientSparrowAddress: email.to,
      confirmationCode: null,
      confirmationUrl: null,
      autoConfirmed: false,
    }
  }

  // 1. Extract confirmation code (fallback) and confirmation URL
  const codeMatch = combinedText.match(GMAIL_CONFIRM_CODE_REGEX)
  const confirmationCode = codeMatch ? codeMatch[1] || codeMatch[2] : null

  const urlMatch = combinedText.match(GMAIL_CONFIRM_URL_REGEX)
  const confirmationUrl = urlMatch
    ? urlMatch[0].replace(/&amp;/g, '&')
    : null

  if (!confirmationUrl) {
    return {
      isGmailVerification: true,
      recipientSparrowAddress: email.to,
      confirmationCode,
      confirmationUrl: null,
      autoConfirmed: false,
      error: 'No confirmation URL found in Gmail verification email',
    }
  }

  try {
    // 2. Step A: GET the confirmation link (loads the page with the "Confirm" button)
    const pageResponse = await fetch(confirmationUrl, {
      method: 'GET',
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36',
        Accept: 'text/html,application/xhtml+xml',
      },
      redirect: 'follow',
    })

    const html = await pageResponse.text()
    const cookies = pageResponse.headers.get('set-cookie') || ''

    // 3. Parse the <form method="post" action="..."> and any hidden inputs on the confirmation page
    const formActionMatch = html.match(/<form[^>]*action=["']([^"']+)["']/i)
    const postUrl = formActionMatch
      ? new URL(
          formActionMatch[1].replace(/&amp;/g, '&'),
          confirmationUrl
        ).toString()
      : confirmationUrl

    // Collect any hidden form inputs (e.g. token / scd parameters)
    const formParams = new URLSearchParams()
    const inputRegex = /<input[^>]+>/gi
    let inputMatch: RegExpExecArray | null
    while ((inputMatch = inputRegex.exec(html)) !== null) {
      const tag = inputMatch[0]
      const nameMatch = tag.match(/name=["']([^"']+)["']/i)
      const valueMatch = tag.match(/value=["']([^"']*)["']/i)
      if (nameMatch) {
        formParams.append(nameMatch[1], valueMatch ? valueMatch[1] : '')
      }
    }

    // 4. Step B: POST the form to click the "Confirm" button on Google's server
    const confirmResponse = await fetch(postUrl, {
      method: 'POST',
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36',
        'Content-Type': 'application/x-www-form-urlencoded',
        ...(cookies ? { Cookie: cookies } : {}),
      },
      body: formParams.toString(),
      redirect: 'follow',
    })

    return {
      isGmailVerification: true,
      recipientSparrowAddress: email.to,
      confirmationCode,
      confirmationUrl,
      autoConfirmed: confirmResponse.ok,
    }
  } catch (err: any) {
    return {
      isGmailVerification: true,
      recipientSparrowAddress: email.to,
      confirmationCode,
      confirmationUrl,
      autoConfirmed: false,
      error: err?.message || 'Failed to auto-submit confirmation form',
    }
  }
}
