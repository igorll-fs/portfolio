import { useRef } from 'react'
import { motion, useInView } from 'framer-motion'
import { Star, Quote } from 'lucide-react'
import { useLanguage } from '../i18n/context'

export default function Testimonials() {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: '-80px' })
  const { t } = useLanguage()

  const testimonials = t.depoimentos.items.map(item => ({
    ...item,
    stars: 5,
  }))

  return (
    <section id="depoimentos" className="section-pad bg-section" ref={ref}>
      <div className="max-content">
        <div className="divider" style={{ marginBottom: 'clamp(3rem, 6vw, 5rem)' }} />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5 }}
        >
          <p className="section-label">{t.depoimentos.label}</p>
          <h2 className="section-title">{t.depoimentos.title}</h2>
          <p className="section-subtitle">{t.depoimentos.subtitle}</p>
        </motion.div>

        <div className="testimonials-grid">
          {testimonials.map((te, i) => (
            <motion.div
              key={te.name}
              className="testimonial-card"
              initial={{ opacity: 0, y: 30 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: 0.1 + i * 0.1 }}
            >
              <div className="testimonial-card__header">
                <Quote size={20} className="testimonial-card__quote" />
                <div className="testimonial-card__stars">
                  {Array.from({ length: te.stars }).map((_, j) => (
                    <Star key={j} size={14} fill="#e8b931" color="#e8b931" />
                  ))}
                </div>
              </div>

              <p className="testimonial-card__text">{te.text}</p>

              <div className="testimonial-card__metric">
                {te.metric}
              </div>

              <div className="testimonial-card__footer">
                <div className="testimonial-card__avatar">
                  {te.name.charAt(0)}
                </div>
                <div>
                  <div className="testimonial-card__name">{te.name}</div>
                  <div className="testimonial-card__role">{te.role}</div>
                </div>
                <span className="testimonial-card__service">{te.service}</span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
