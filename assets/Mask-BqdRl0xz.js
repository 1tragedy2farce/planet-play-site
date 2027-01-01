var e=`/** A lucha mask in a 200 x 220 box. */
export const Mask = ({ main, trim }: { main: string; trim: string }) => (
  <g>
    <path d="M100 6C160 6 190 48 188 104C186 164 150 214 100 214C50 214 14 164 12 104C10 48 40 6 100 6Z" fill={main} /><path d="M100 6C112 34 112 60 100 84C88 60 88 34 100 6Z" fill={trim} />
    <path d="M100 6C40 6 10 48 12 104C14 164 50 214 100 214C64 190 40 150 40 104C40 60 60 26 100 6Z" fill="#000" opacity=".18" />
    <path d="M24 84Q60 58 92 104Q60 134 30 116ZM176 84Q140 58 108 104Q140 134 170 116Z" fill={trim} /><path d="M40 92Q62 80 80 104Q58 116 44 108ZM160 92Q138 80 120 104Q142 116 156 108Z" fill="#fff" /><circle cx="64" cy="100" r="7" fill="#15060d" /><circle cx="136" cy="100" r="7" fill="#15060d" />
    <path d="M56 160Q100 128 144 160Q132 196 100 196Q68 196 56 160Z" fill={trim} /><path d="M72 164Q100 148 128 164Q120 182 100 182Q80 182 72 164Z" fill="#fff" /><path d="M76 166H124" stroke="#15060d" strokeWidth="4" />
  </g>
)
export const RED = '#e0322d'
export const TEAL = '#15857c'
`;export{e as default};