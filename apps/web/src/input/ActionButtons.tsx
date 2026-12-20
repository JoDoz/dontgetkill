type Props = {
  onAttack: () => void;
  disabled?: boolean;
};

export function ActionButtons({ onAttack, disabled }: Props) {
  return (
    <button className="attack-button" disabled={disabled} onPointerDown={onAttack}>
      Attack
    </button>
  );
}
