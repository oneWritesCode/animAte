"use client";

// Color Orbit Cluster: pure CSS, no dependencies. Drop it anywhere; it sizes itself.

// Tweak these
const SCALE = 1.4; // overall size
const BACKGROUND = "#ffffff";

const CSS = `.a54807 .a54807-o{position:absolute;inset:0;animation:a54807-r linear infinite}.a54807 .a54807-o i{position:absolute;border-radius:50%}@keyframes a54807-r{to{transform:rotate(360deg)}}@media (prefers-reduced-motion:reduce){.a54807 *{animation:none !important}}`;

export default function ColorOrbitCluster() {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="flex h-full min-h-[200px] w-full min-w-[260px] items-center justify-center"
      style={{ background: BACKGROUND }}
    >
      <style>{CSS}</style>
      <div className="a54807" style={{ position: "relative", width: 60, height: 60, transform: `scale(${SCALE})` }}>
        <div className="a54807-o" style={{animationDuration:"1.4s"}}><i style={{left:20,top:25,width:9,height:9,background:"#f2bf12"}} /></div><div className="a54807-o" style={{animationDuration:"2.2s"}}><i style={{left:15,top:27,width:6,height:6,background:"#1c1ce0"}} /></div><div className="a54807-o" style={{animationDuration:"1.8s"}}><i style={{left:18,top:27,width:5,height:5,background:"#e5261b"}} /></div><div className="a54807-o" style={{animationDuration:"2.8s"}}><i style={{left:12,top:28,width:4,height:4,background:"#f2bf12"}} /></div><div className="a54807-o" style={{animationDuration:"1.2s"}}><i style={{left:21,top:28,width:3,height:3,background:"#1c1ce0"}} /></div><div className="a54807-o" style={{animationDuration:"3.2s"}}><i style={{left:13,top:27,width:5,height:5,background:"#e5261b"}} /></div><div className="a54807-o" style={{animationDuration:"2.0s"}}><i style={{left:18,top:28,width:4,height:4,background:"#17c9b2"}} /></div><div className="a54807-o" style={{animationDuration:"1.0s"}}><i style={{left:24,top:28,width:3,height:3,background:"#f2bf12"}} /></div>
      </div>
    </div>
  );
}
