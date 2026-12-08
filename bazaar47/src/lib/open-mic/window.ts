// lib/open-mic/window.ts

/**
 * Open Mic submission window:
 * - Opens: Thursday 12:00 AM (normal)
 * - Closes: Tuesday 11:00 AM (normal)
 * - Closed entirely on Wednesday.
 */
export function isSubmissionWindowOpen(now: Date = new Date()): boolean {
  // ============================================
  // MANUAL OVERRIDE
  // ============================================
  // If we need to close the form early because a week is full,
  // set the date/time here. The form will remain CLOSED until this time.
  // 
  // To disable the override, set this to null.
  const OVERRIDE_REOPEN_TIME = new Date('2026-12-10T09:00:00').getTime() // Thursday, Dec 10 at 9:00 AM
  
  if (OVERRIDE_REOPEN_TIME) {
    const nowMs = now.getTime()
    if (nowMs < OVERRIDE_REOPEN_TIME) {
      return false // Form is forcefully closed until the override time
    }
  }

  // ============================================
  // NORMAL SCHEDULE LOGIC
  // ============================================
  const day = now.getDay() // 0=Sun, 1=Mon, 2=Tue, 3=Wed, 4=Thu, 5=Fri, 6=Sat
  
  // Closed all day Wednesday
  if (day === 3) return false

  // Tuesday cutoff at 11:00 AM
  if (day === 2) {
    const hours = now.getHours()
    if (hours >= 11) return false
  }

  return true
}