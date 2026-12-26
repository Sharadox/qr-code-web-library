/** Every word the scanner shows, in the page's language. */
export interface QrCodeScannerWords {
  /** The button that turns the camera on ("Start Camera"). */
  start: string;
  /** The button that turns it off ("Stop Camera"). */
  stop: string;
  /** The video's name for screen readers ("Camera"). */
  camera: string;
  /** Under the video while it looks ("Point the camera at the QR code."). */
  aim: string;
  /** When the camera isn't allowed ("The camera isn't allowed: allow it in the browser's settings, or type the code."). */
  refused: string;
  /** When there is no camera ("There's no camera here: type the code."). */
  unavailable: string;
  /** The button that opens the typed code ("Type the Code"). */
  type: string;
  /** The typed code's label ("Code"). */
  code: string;
  /** The typed code's button ("Open"). */
  open: string;
}

export interface QrCodeScannerProperties {
  /** The text of the first code read, or typed; the camera is off by then. */
  onRead: (text: string) => void;
  words: QrCodeScannerWords;
  className?: string;
}

/** Where the scanner is: waiting for a press, starting the camera, looking, or unable to (refused, no camera). */
export type QrCodeScannerState = "idle" | "starting" | "scanning" | "refused" | "unavailable";
