"use client";
import { useCallback, useEffect, useEffectEvent, useRef, useState } from "react";
import { Button } from "@sharadox/interface-web-library/button";
import { TextField } from "@sharadox/interface-web-library/text-field";
import { classNames } from "@sharadox/web-library/class-name";
import { createQrCodeReader } from "@sharadox/qr-code-web-library/qr-code-reader";
import styles from "./index.module.scss";
import type { QrCodeScannerProperties, QrCodeScannerState } from "@sharadox/qr-code-web-library/qr-code-scanner/type";

/** How often a frame is read, in milliseconds. */
const INTERVAL = 150;

/**
 * Reads a QR code with the phone's back camera: it starts by itself when the camera is already allowed, else on a
 * press, so the browser asks at a moment the person expects. When the camera is refused or missing it says so and
 * offers the typed code, which is always one press away. The camera stops as soon as a code is read, on Stop, and when
 * the scanner leaves the page.
 *
 * @example
 * <QrCodeScanner words={words.scanner} onRead={(text) => router.push(scanPath(text))} />
 */
export function QrCodeScanner({ onRead, words, className }: QrCodeScannerProperties) {
  const [state, setState] = useState<QrCodeScannerState>("idle");
  const [typing, setTyping] = useState(false);
  const [code, setCode] = useState("");
  const video = useRef<HTMLVideoElement>(null);
  const session = useRef<{ stream?: MediaStream; timer?: ReturnType<typeof setTimeout>; active: boolean }>({
    active: false,
  });
  const report = useEffectEvent(onRead);

  const stop = useCallback(() => {
    const current = session.current;
    current.active = false;
    clearTimeout(current.timer);
    current.stream?.getTracks().forEach((track) => track.stop());
    session.current = { active: false };
  }, []);

  const fail = useCallback(
    (error: unknown) => {
      stop();
      const name = (error as { name?: string }).name;
      setState(name === "NotAllowedError" || name === "SecurityError" ? "refused" : "unavailable");
    },
    [stop],
  );

  const start = useCallback(async () => {
    stop();
    const current: typeof session.current = { active: true };
    session.current = current;
    setState("starting");
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false,
      });
      current.stream = stream;
      if (!current.active) return stream.getTracks().forEach((track) => track.stop());
      setState("scanning");
    } catch (error) {
      if (current.active) fail(error);
    }
  }, [stop, fail]);

  useEffect(() => {
    const current = session.current;
    if (state !== "scanning" || !current.stream) return;
    const element = video.current!;
    element.srcObject = current.stream;
    void (async () => {
      try {
        await element.play();
        const reader = await createQrCodeReader();
        const look = async () => {
          const text = await reader.read(element);
          if (!current.active) return;
          if (!text) return void (current.timer = setTimeout(look, INTERVAL));
          stop();
          setState("idle");
          report(text);
        };
        await look();
      } catch (error) {
        if (current.active) fail(error);
      }
    })();
  }, [state, stop, fail]);

  useEffect(() => {
    let mounted = true;
    void (async () => {
      if (!navigator.mediaDevices) return setState("unavailable");
      const permission = await navigator.permissions
        ?.query({ name: "camera" as PermissionName })
        .catch(() => undefined);
      if (!mounted) return;
      if (permission?.state === "granted") void start();
      else if (permission?.state === "denied") setState("refused");
    })();
    return () => {
      mounted = false;
      stop();
    };
  }, [start, stop]);

  const looking = state === "starting" || state === "scanning";
  const showTyped = typing || state === "refused" || state === "unavailable";
  return (
    <div className={classNames(styles.scanner, className)}>
      {looking && (
        <>
          <div className={styles.viewer}>
            <video ref={video} className={styles.video} aria-label={words.camera} muted playsInline />
            <span className={styles.frame} aria-hidden="true" />
          </div>
          <p className={styles.message} role="status">
            {words.aim}
          </p>
        </>
      )}
      {state === "refused" && (
        <p className={styles.message} role="status">
          {words.refused}
        </p>
      )}
      {state === "unavailable" && (
        <p className={styles.message} role="status">
          {words.unavailable}
        </p>
      )}
      <div className={styles.actions}>
        {looking ? (
          <Button
            look="secondary"
            onClick={() => {
              stop();
              setState("idle");
            }}
          >
            {words.stop}
          </Button>
        ) : (
          state !== "unavailable" && (
            <Button look="primary" onClick={() => void start()}>
              {words.start}
            </Button>
          )
        )}
        {!showTyped && (
          <Button look="plain" onClick={() => setTyping(true)}>
            {words.type}
          </Button>
        )}
      </div>
      {showTyped && (
        <form
          className={styles.form}
          onSubmit={(event) => {
            event.preventDefault();
            const text = code.trim();
            if (!text) return;
            stop();
            onRead(text);
          }}
        >
          <TextField
            label={words.code}
            value={code}
            onChange={(event) => setCode(event.target.value)}
            autoComplete="off"
          />
          <Button look="secondary" type="submit">
            {words.open}
          </Button>
        </form>
      )}
    </div>
  );
}
