"use client";

import { Modal } from "@/components/ui/Modal";
import { ModelFactory } from "@/components/output/ModelFactory";

type Platform = "ios" | "android" | "web" | "database";

const TITLES: Record<Platform, string> = {
  ios: "iOS — Model Generator",
  android: "Android — Model Generator",
  web: "Web — Model Generator",
  database: "Database — SQL Schema",
};

interface ModelFactoryModalProps {
  platform: Platform | null;
  onClose: () => void;
}

export function ModelFactoryModal({ platform, onClose }: ModelFactoryModalProps) {
  if (!platform) return null;

  return (
    <Modal
      open={!!platform}
      onClose={onClose}
      title={TITLES[platform]}
      subtitle="Generated locally — nothing leaves your browser"
    >
      <ModelFactory platform={platform} />
    </Modal>
  );
}
