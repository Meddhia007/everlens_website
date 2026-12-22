import mongoose, { Schema, Document, Model } from 'mongoose';

export type GalleryStatus = 'draft' | 'active' | 'archived';

export type ProductionStage =
  | 'files_uploaded'
  | 'editing_photos'
  | 'photos_ready'
  | 'editing_film'
  | 'film_ready'
  | 'album_production'
  | 'delivered';

export interface IStageHistoryItem {
  stage: ProductionStage;
  reachedAt: Date;
}

export type ClientPackType = 'standard' | 'custom';

export interface IClientPack {
  type: ClientPackType;
  packId?: string;
  eventLabel?: string;
  title: string;
  subtitle?: string;
  price?: string;
  features: string[];
  notes?: string;
}

export interface IContractFile {
  _id?: mongoose.Types.ObjectId;
  r2Key: string;
  filename: string;
  contentType: string;
  fileType: 'pdf' | 'image';
  size?: number;
  uploadedAt: Date;
}

export interface IClientPayment {
  finalPrice?: number;
  advancePaid?: number;
  currency?: string;
}

export interface IGallery extends Document {
  coupleNames: string;
  weddingDate: Date;
  clientEmail: string;
  passwordHash: string;
  clientPasswordEncrypted?: string;
  passwordUpdatedAt?: Date;
  status: GalleryStatus;
  photoLimit: number;
  productionStage: ProductionStage;
  stageHistory: IStageHistoryItem[];
  selectedPack?: IClientPack;
  selectedPacks?: IClientPack[];
  payment?: IClientPayment;
  contractFiles?: IContractFile[];
  expirationDate?: Date;
  guestPin?: string;
  guestLinkToken?: string;
  expirationNotice7DaysSentAt?: Date;
  expirationNotice1DaySentAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ClientPaymentSchema = new Schema<IClientPayment>(
  {
    finalPrice: {
      type: Number,
      min: 0,
    },
    advancePaid: {
      type: Number,
      min: 0,
    },
    currency: {
      type: String,
      default: 'DT',
      trim: true,
    },
  },
  { _id: false }
);

const ClientPackSchema = new Schema<IClientPack>(
  {
    type: {
      type: String,
      enum: ['standard', 'custom'],
      default: 'standard',
    },
    packId: {
      type: String,
      trim: true,
    },
    eventLabel: {
      type: String,
      default: '',
      trim: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    subtitle: {
      type: String,
      default: '',
      trim: true,
    },
    price: {
      type: String,
      default: '',
      trim: true,
    },
    features: {
      type: [String],
      default: [],
    },
    notes: {
      type: String,
      default: '',
      trim: true,
    },
  },
  { _id: false }
);

const ContractFileSchema = new Schema<IContractFile>({
  r2Key: {
    type: String,
    required: true,
    trim: true,
  },
  filename: {
    type: String,
    required: true,
    trim: true,
  },
  contentType: {
    type: String,
    required: true,
    trim: true,
  },
  fileType: {
    type: String,
    enum: ['pdf', 'image'],
    required: true,
  },
  size: {
    type: Number,
  },
  uploadedAt: {
    type: Date,
    default: Date.now,
  },
});

const GallerySchema = new Schema<IGallery>(
  {
    coupleNames: {
      type: String,
      required: [true, 'Couple names are required'],
      trim: true,
    },
    weddingDate: {
      type: Date,
      required: [true, 'Wedding date is required'],
    },
    clientEmail: {
      type: String,
      required: [true, 'Client email is required'],
      lowercase: true,
      trim: true,
      index: true,
    },
    passwordHash: {
      type: String,
      required: [true, 'Password hash is required'],
    },
    clientPasswordEncrypted: {
      type: String,
    },
    passwordUpdatedAt: {
      type: Date,
    },
    status: {
      type: String,
      enum: ['draft', 'active', 'archived'],
      default: 'draft',
      index: true,
    },
    photoLimit: {
      type: Number,
      default: 50,
      min: 1,
    },
    productionStage: {
      type: String,
      enum: [
        'files_uploaded',
        'editing_photos',
        'photos_ready',
        'editing_film',
        'film_ready',
        'album_production',
        'delivered',
      ],
      default: 'files_uploaded',
      index: true,
    },
    stageHistory: [
      {
        stage: {
          type: String,
          required: true,
        },
        reachedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
    selectedPack: {
      type: ClientPackSchema,
      default: undefined,
    },
    selectedPacks: {
      type: [ClientPackSchema],
      default: [],
    },
    payment: {
      type: ClientPaymentSchema,
      default: undefined,
    },
    contractFiles: {
      type: [ContractFileSchema],
      default: [],
    },
    expirationDate: {
      type: Date,
    },
    expirationNotice7DaysSentAt: {
      type: Date,
    },
    expirationNotice1DaySentAt: {
      type: Date,
    },
    guestPin: {
      type: String,
      trim: true,
    },
    guestLinkToken: {
      type: String,
      trim: true,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

export const Gallery: Model<IGallery> =
  mongoose.models.Gallery || mongoose.model<IGallery>('Gallery', GallerySchema);

export default Gallery;
