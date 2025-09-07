import { Card, CardContent } from "@/components/ui/card";

const testimonials = [
  {
    id: 1,
    name: "Maria González",
    time: "about 1 hour ago",
    avatar: "https://i.pravatar.cc/300?u=1",
    content: "I've been using the service for our email validation and it's been incredibly reliable. The interface is intuitive, and we've seen improved delivery rates by 40% since we started using it."
  },
  {
    id: 2,
    name: "David Thompson", 
    time: "about 6 hours ago",
    avatar: "https://i.pravatar.cc/300?u=1500",
    content: "Very quick and easy to configure. Took less than 5 minutes to set up and start validating emails. Exactly what I needed without the complexity of other services."
  },
  {
    id: 3,
    name: "Isabella Romano",
    time: "about 12 hours ago", 
    avatar: "https://i.pravatar.cc/300?u=20",
    content: "The API integrates seamlessly with our platform. It accurately identifies invalid emails, helping us maintain a clean, active list. Our engagement rates have improved significantly."
  },
  {
    id: 4,
    name: "Alexandra Kim",
    time: "2 days ago",
    avatar: "https://i.pravatar.cc/300?u=70", 
    content: "Finally found a service that actually delivers on its promise. Cleaned over 50,000 emails from our database and our reputation score has improved dramatically."
  },
  {
    id: 5,
    name: "Michael Chen",
    time: "2 days ago",
    avatar: "https://i.pravatar.cc/300?u=92",
    content: "What sets them apart is their excellent customer support. Any questions I had were answered within hours. The validation accuracy is impressive too."
  },
  {
    id: 6,
    name: "Laura Martinez", 
    time: "2 days ago",
    avatar: "https://i.pravatar.cc/300?u=221",
    content: "Been using it for 6 months now and it's prevented countless spam issues. The real-time validation feature is fantastic for our signup forms."
  }
];

export default function Testimonials() {
  return (
    <section className="py-16 bg-card overflow-hidden">
      <div className="relative">
        <div className="testimonial-scroll flex space-x-8" style={{ width: '200%' }}>
          {/* First set of testimonials */}
          {testimonials.map((testimonial) => (
            <div key={testimonial.id} className="flex-shrink-0 w-80 bg-background rounded-xl p-6 shadow-sm border border-border">
              <div className="flex items-center space-x-3 mb-4">
                <img 
                  src={testimonial.avatar} 
                  alt={testimonial.name} 
                  className="w-10 h-10 rounded-full" 
                  data-testid={`img-avatar-${testimonial.id}`}
                />
                <div>
                  <h4 className="font-semibold text-sm" data-testid={`text-name-${testimonial.id}`}>
                    {testimonial.name}
                  </h4>
                  <p className="text-xs text-muted-foreground" data-testid={`text-time-${testimonial.id}`}>
                    {testimonial.time}
                  </p>
                </div>
              </div>
              <p className="text-sm text-foreground" data-testid={`text-content-${testimonial.id}`}>
                {testimonial.content}
              </p>
            </div>
          ))}
          
          {/* Duplicate set for seamless scroll */}
          {testimonials.map((testimonial) => (
            <div key={`duplicate-${testimonial.id}`} className="flex-shrink-0 w-80 bg-background rounded-xl p-6 shadow-sm border border-border">
              <div className="flex items-center space-x-3 mb-4">
                <img 
                  src={testimonial.avatar} 
                  alt={testimonial.name} 
                  className="w-10 h-10 rounded-full" 
                />
                <div>
                  <h4 className="font-semibold text-sm">{testimonial.name}</h4>
                  <p className="text-xs text-muted-foreground">{testimonial.time}</p>
                </div>
              </div>
              <p className="text-sm text-foreground">{testimonial.content}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
