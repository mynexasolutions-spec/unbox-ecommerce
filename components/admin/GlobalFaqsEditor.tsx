'use client'

import { useState } from 'react'
import { Plus, Trash2, GripVertical, Save } from 'lucide-react'
import { addGlobalFaq, updateGlobalFaq, deleteGlobalFaq, updateGlobalFaqOrders, saveFaqSectionConfig } from '@/actions/global_faqs'

type Faq = {
  id: string
  question: string
  answer: string
  display_order: number
}

interface GlobalFaqsEditorProps {
  initialFaqs: Faq[];
  faqSectionConfig?: { eyebrow: string; title: string; subtitle: string };
}

export function GlobalFaqsEditor({ initialFaqs, faqSectionConfig }: GlobalFaqsEditorProps) {
  const [faqs, setFaqs] = useState<Faq[]>(initialFaqs)
  const [isAdding, setIsAdding] = useState(false)
  const [loading, setLoading] = useState(false)

  // FAQ headings state
  const [eyebrow, setEyebrow] = useState(faqSectionConfig?.eyebrow || '★ HAVE A QUESTION?')
  const [title, setTitle] = useState(faqSectionConfig?.title || 'GOT QUESTIONS?')
  const [subtitle, setSubtitle] = useState(faqSectionConfig?.subtitle || 'Everything you need to know before you surprise your favorite person.')
  const [savingConfig, setSavingConfig] = useState(false)

  async function handleSaveConfig() {
    setSavingConfig(true)
    const res = await saveFaqSectionConfig(eyebrow, title, subtitle)
    if (res.success) {
      alert('FAQ Section headers saved successfully!')
    } else {
      alert('Error saving section headers: ' + res.error)
    }
    setSavingConfig(false)
  }

  async function handleAdd(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    const formData = new FormData(e.currentTarget)
    const res = await addGlobalFaq(formData)
    if (res.success && res.data) {
      setFaqs([...faqs, res.data])
      setIsAdding(false)
    } else {
      alert('Error adding FAQ')
    }
    setLoading(false)
  }

  async function handleDelete(id: string) {
    if (!confirm('Are you sure you want to delete this global FAQ?')) return
    setLoading(true)
    const res = await deleteGlobalFaq(id)
    if (res.success) {
      setFaqs(faqs.filter(f => f.id !== id))
    } else {
      alert('Error deleting FAQ')
    }
    setLoading(false)
  }

  async function handleUpdate(id: string, e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    const formData = new FormData(e.currentTarget)
    const res = await updateGlobalFaq(id, formData)
    if (res.success && res.data) {
      setFaqs(faqs.map(f => f.id === id ? res.data : f))
      alert('Saved!')
    } else {
      alert('Error updating FAQ')
    }
    setLoading(false)
  }

  const moveUp = async (index: number) => {
    if (index === 0) return
    const newFaqs = [...faqs]
    const temp = newFaqs[index].display_order
    newFaqs[index].display_order = newFaqs[index - 1].display_order
    newFaqs[index - 1].display_order = temp
    newFaqs.sort((a, b) => a.display_order - b.display_order)
    setFaqs(newFaqs)
    
    // Save to DB
    await updateGlobalFaqOrders([
      { id: newFaqs[index].id, display_order: newFaqs[index].display_order },
      { id: newFaqs[index - 1].id, display_order: newFaqs[index - 1].display_order }
    ])
  }

  const moveDown = async (index: number) => {
    if (index === faqs.length - 1) return
    const newFaqs = [...faqs]
    const temp = newFaqs[index].display_order
    newFaqs[index].display_order = newFaqs[index + 1].display_order
    newFaqs[index + 1].display_order = temp
    newFaqs.sort((a, b) => a.display_order - b.display_order)
    setFaqs(newFaqs)

    // Save to DB
    await updateGlobalFaqOrders([
      { id: newFaqs[index].id, display_order: newFaqs[index].display_order },
      { id: newFaqs[index + 1].id, display_order: newFaqs[index + 1].display_order }
    ])
  }

  return (
    <div className="space-y-10">
      {/* FAQ Section Header Configuration */}
      <div className="border border-stone-200 rounded-xl p-5 bg-stone-50/50 space-y-4">
        <div>
          <h2 className="text-base font-semibold leading-7 text-gray-900">FAQ Section Header Customizer</h2>
          <p className="mt-1 text-xs text-gray-500">
            Customize the eyebrow text, main title, and description displayed above the FAQ accordion items on the homepage.
          </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700">Eyebrow Badge</label>
            <input
              type="text"
              value={eyebrow}
              onChange={(e) => setEyebrow(e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-teal-500 focus:ring-teal-500 sm:text-sm border py-2 px-3 bg-white"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700">Main Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-teal-500 focus:ring-teal-500 sm:text-sm border py-2 px-3 bg-white"
              required
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold uppercase tracking-wider text-gray-700">Subtitle Description</label>
            <textarea
              rows={2}
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-teal-500 focus:ring-teal-500 sm:text-sm border py-2 px-3 bg-white"
              required
            />
          </div>
        </div>
        <div className="flex justify-end">
          <button
            type="button"
            onClick={handleSaveConfig}
            disabled={savingConfig}
            className="inline-flex items-center gap-x-1.5 rounded-md bg-teal-800 px-3.5 py-2 text-sm font-semibold text-white shadow-sm hover:bg-teal-700 disabled:opacity-50"
          >
            <Save className="h-4.5 w-4.5" />
            {savingConfig ? "Saving Headers..." : "Save Headers"}
          </button>
        </div>
      </div>

      <div className="border-t border-stone-200 my-6" />

      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold leading-7 text-gray-900">FAQ Question Items</h2>
          <p className="mt-1 text-xs text-gray-500">
            Add, update, delete or rearrange the individual accordion questions.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setIsAdding(true)}
          className="inline-flex items-center gap-x-1.5 rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500"
        >
          <Plus className="-ml-0.5 h-5 w-5" />
          Add FAQ Item
        </button>
      </div>

      <div className="space-y-4">
        {faqs.map((faq, index) => (
          <form key={faq.id} onSubmit={(e) => handleUpdate(faq.id, e)} className="relative flex items-start gap-4 p-4 border rounded-lg bg-gray-50 group">
            <div className="flex flex-col gap-1 pt-2">
              <button type="button" onClick={() => moveUp(index)} disabled={index === 0} className="text-gray-400 hover:text-gray-600 disabled:opacity-30">
                <GripVertical className="h-4 w-4" />
              </button>
              <button type="button" onClick={() => moveDown(index)} disabled={index === faqs.length - 1} className="text-gray-400 hover:text-gray-600 disabled:opacity-30">
                <GripVertical className="h-4 w-4" />
              </button>
            </div>
            
            <div className="flex-1 space-y-4">
              <div>
                <input
                  type="text"
                  name="question"
                  defaultValue={faq.question}
                  className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
                  required
                />
              </div>
              <div>
                <textarea
                  name="answer"
                  rows={2}
                  defaultValue={faq.answer}
                  className="block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
                  required
                />
              </div>
            </div>

            <div className="flex flex-col gap-2 pt-1">
              <button
                type="button"
                onClick={() => handleDelete(faq.id)}
                disabled={loading}
                className="rounded-md bg-white px-2.5 py-1.5 text-sm font-semibold text-red-600 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50"
              >
                <Trash2 className="h-4 w-4" />
              </button>
              <button
                type="submit"
                disabled={loading}
                className="rounded-md bg-white px-2.5 py-1.5 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50"
              >
                Save
              </button>
            </div>
          </form>
        ))}

        {isAdding && (
          <form onSubmit={handleAdd} className="relative flex items-start gap-4 p-4 border rounded-lg bg-white border-indigo-200">
            <div className="flex-1 space-y-4">
              <div>
                <label className="block text-sm font-medium leading-6 text-gray-900">Question</label>
                <input
                  type="text"
                  name="question"
                  className="mt-1 block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium leading-6 text-gray-900">Answer</label>
                <textarea
                  name="answer"
                  rows={2}
                  className="mt-1 block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6"
                  required
                />
              </div>
            </div>
            <div className="flex flex-col gap-2 pt-6">
              <button
                type="submit"
                disabled={loading}
                className="rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500"
              >
                Add
              </button>
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50"
              >
                Cancel
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
