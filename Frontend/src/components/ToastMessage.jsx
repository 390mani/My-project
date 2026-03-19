import React from 'react'

const toneClasses = {
  success: 'border-emerald-200 bg-emerald-50 text-emerald-800',
  error: 'border-rose-200 bg-rose-50 text-rose-800',
  info: 'border-sky-200 bg-sky-50 text-sky-800',
}

const ToastMessage = ({ toast, onClose }) => {
  if (!toast?.message) return null

  return (
    <div className="pointer-events-none fixed right-4 top-4 z-[70] flex w-full max-w-sm justify-end">
      <div className={`pointer-events-auto rounded-2xl border px-4 py-3 shadow-xl backdrop-blur ${toneClasses[toast.type || 'info']}`}>
        <div className="flex items-start gap-3">
          <div className="flex-1">
            <p className="text-sm font-semibold">{toast.title || 'Message'}</p>
            <p className="mt-1 text-sm">{toast.message}</p>
          </div>
          <button
            onClick={onClose}
            className="rounded-full bg-white/70 px-2 py-1 text-xs font-semibold text-slate-600 transition hover:bg-white"
          >
            X
          </button>
        </div>
      </div>
    </div>
  )
}

export default ToastMessage
