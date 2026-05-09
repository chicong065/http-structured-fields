/**
 * Named character codes used by the parser and serializer.
 *
 * Centralising these here removes the `0x22 /* " *\/` style of magic numbers
 * from call sites. Each constant is the result of `someChar.charCodeAt(0)`,
 * but expressed as a hex literal so the exact byte value is visible to the
 * reader.
 */

/** Sentinel returned by `peek(cursor)` when the cursor is past the end of input. */
export const EOF = -1

/** Horizontal tab (`\t`). */
export const HTAB = 0x09
/** Space (` `). */
export const SP = 0x20

/** Double-quote character (`"`). */
export const QUOTE = 0x22
/** Percent sign (`%`). */
export const PERCENT = 0x25
/** Left parenthesis (`(`). */
export const LPAREN = 0x28
/** Right parenthesis (`)`). */
export const RPAREN = 0x29
/** Asterisk (`*`). */
export const ASTERISK = 0x2a
/** Comma (`,`). */
export const COMMA = 0x2c
/** Hyphen-minus (`-`). */
export const HYPHEN_MINUS = 0x2d
/** Full stop (`.`). */
export const DOT = 0x2e

/** Digit `0`. */
export const DIGIT_ZERO = 0x30
/** Digit `1`. */
export const DIGIT_ONE = 0x31
/** Digit `9`. Useful for range checks paired with {@link DIGIT_ZERO}. */
export const DIGIT_NINE = 0x39

/** Colon (`:`). */
export const COLON = 0x3a
/** Semicolon (`;`). */
export const SEMICOLON = 0x3b
/** Equals sign (`=`). */
export const EQUALS = 0x3d
/** Question mark (`?`). */
export const QUESTION_MARK = 0x3f
/** At sign (`@`). */
export const AT_SIGN = 0x40

/** Uppercase letter `A`. */
export const UPPER_A = 0x41
/** Uppercase letter `Z`. Upper bound for the uppercase ASCII range. */
export const UPPER_Z = 0x5a

/** Backslash (`\`). */
export const BACKSLASH = 0x5c

/** Lowercase letter `a`. Also the lower bound for percent-encoded hex digits. */
export const LOWER_A = 0x61
/** Lowercase letter `f`. Upper bound for percent-encoded hex digits. */
export const LOWER_F = 0x66
/** Lowercase letter `z`. Upper bound for the lowercase ASCII range. */
export const LOWER_Z = 0x7a

/** Tilde (`~`). Upper bound of printable ASCII. */
export const TILDE = 0x7e
