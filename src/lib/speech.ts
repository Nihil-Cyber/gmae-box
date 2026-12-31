import { useSyncExternalStore } from 'react'

type Lang = 'zh-HK' | 'en-US'

function voices(): SpeechSynthesisVoice[] {
  return window.speechSynthesis?.getVoices() ?? []
}

export function isCantonese(voice: { lang: string }): boolean {
  return /^(zh[-_]HK|yue)/i.test(voice.lang)
}

/** 有聲音清單但冇粵語，就唔好用普通話讀，免得教錯音。 */
export function speak(text: string, lang: Lang = 'zh-HK'): void {
  const synth = window.speechSynthesis
  if (!synth || !text) return
  synth.cancel()
  const utter = new SpeechSynthesisUtterance(text)
  utter.lang = lang
  utter.rate = 0.85
  if (lang === 'zh-HK') {
    const all = voices()
    const voice = all.find(isCantonese)
    if (all.length > 0 && !voice) return
    if (voice) utter.voice = voice
  }
  synth.speak(utter)
}

export function stopSpeaking(): void {
  window.speechSynthesis?.cancel()
}

function subscribe(onChange: () => void): () => void {
  const synth = window.speechSynthesis
  synth?.addEventListener?.('voiceschanged', onChange)
  return () => synth?.removeEventListener?.('voiceschanged', onChange)
}

/** 聲音清單未載入時當有，載入後確定冇先提大人。 */
export function useCantoneseVoice(): boolean {
  return useSyncExternalStore(subscribe, () => {
    if (!window.speechSynthesis) return false
    const all = voices()
    return all.length === 0 || all.some(isCantonese)
  })
}
