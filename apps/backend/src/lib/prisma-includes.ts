import { Prisma } from '../../generated/prisma/client'

/**
 * Shared Prisma include objects to ensure consistent nested data
 * matching the DTO schemas across all services.
 */

// User fields for nested user objects in DTOs
export const userSelect = {
  id: true,
  email: true,
  firstName: true,
  lastName: true,
  profilePictureUrl: true,
  role: true,
} satisfies Prisma.UserSelect

// Vet profile with nested user
export const vetWithUser = {
  include: {
    user: {
      select: userSelect,
    },
  },
} satisfies Prisma.VetProfileDefaultArgs

// CreatedBy vet (minimal fields)
export const createdByVetSelect = {
  id: true,
  firstName: true,
  lastName: true,
} satisfies Prisma.VetProfileSelect

// Owner with nested user and createdBy
export const ownerWithRelations = {
  include: {
    claimedBy: {
      select: userSelect,
    },
    createdBy: {
      select: createdByVetSelect,
    },
  },
} satisfies Prisma.OwnerProfileDefaultArgs

// Pet with nested owner (which includes user and createdBy)
export const petWithOwner = {
  include: {
    owner: {
      include: {
        claimedBy: {
          select: userSelect,
        },
        createdBy: {
          select: createdByVetSelect,
        },
      },
    },
  },
} satisfies Prisma.PetDefaultArgs

// Clinical record with nested vet and pet
export const clinicalRecordWithRelations = {
  include: {
    vet: {
      include: {
        user: {
          select: userSelect,
        },
      },
    },
    pet: {
      include: {
        owner: {
          include: {
            claimedBy: {
              select: userSelect,
            },
            createdBy: {
              select: createdByVetSelect,
            },
          },
        },
      },
    },
  },
} satisfies Prisma.ClinicalRecordDefaultArgs

// Consultation with nested vet and pet
export const consultationWithRelations = {
  include: {
    performedBy: {
      include: {
        user: {
          select: userSelect,
        },
      },
    },
    pet: {
      include: {
        owner: {
          include: {
            claimedBy: {
              select: userSelect,
            },
            createdBy: {
              select: createdByVetSelect,
            },
          },
        },
      },
    },
    clinicalRecords: {
      select: {
        id: true,
      },
    },
  },
} satisfies Prisma.ConsultationDefaultArgs

// Exam request with nested relations
export const examRequestWithRelations = {
  include: {
    requestedBy: {
      include: {
        user: {
          select: userSelect,
        },
      },
    },
    requestedFor: {
      include: {
        owner: {
          include: {
            claimedBy: {
              select: userSelect,
            },
            createdBy: {
              select: createdByVetSelect,
            },
          },
        },
      },
    },
    consultation: {
      include: {
        performedBy: {
          include: {
            user: {
              select: userSelect,
            },
          },
        },
        pet: {
          include: {
            owner: {
              include: {
                claimedBy: {
                  select: userSelect,
                },
                createdBy: {
                  select: createdByVetSelect,
                },
              },
            },
          },
        },
      },
    },
    clinicalRecord: {
      include: {
        vet: {
          include: {
            user: {
              select: userSelect,
            },
          },
        },
        pet: {
          include: {
            owner: {
              include: {
                claimedBy: {
                  select: userSelect,
                },
                createdBy: {
                  select: createdByVetSelect,
                },
              },
            },
          },
        },
      },
    },
    result: true,
  },
} satisfies Prisma.ExamRequestDefaultArgs

// Exam result with nested relations
export const examResultWithRelations = {
  include: {
    vet: {
      include: {
        user: {
          select: userSelect,
        },
      },
    },
    pet: {
      include: {
        owner: {
          include: {
            claimedBy: {
              select: userSelect,
            },
            createdBy: {
              select: createdByVetSelect,
            },
          },
        },
      },
    },
    request: {
      include: {
        requestedBy: {
          include: {
            user: {
              select: userSelect,
            },
          },
        },
        requestedFor: {
          include: {
            owner: {
              include: {
                claimedBy: {
                  select: userSelect,
                },
                createdBy: {
                  select: createdByVetSelect,
                },
              },
            },
          },
        },
        consultation: true,
        clinicalRecord: true,
      },
    },
  },
} satisfies Prisma.ExamResultDefaultArgs

// Prescription with nested relations
export const prescriptionWithRelations = {
  include: {
    prescribedBy: {
      include: {
        user: {
          select: userSelect,
        },
      },
    },
    prescribedTo: {
      include: {
        owner: {
          include: {
            claimedBy: {
              select: userSelect,
            },
            createdBy: {
              select: createdByVetSelect,
            },
          },
        },
      },
    },
    clinicalRecord: {
      include: {
        vet: {
          include: {
            user: {
              select: userSelect,
            },
          },
        },
        pet: {
          include: {
            owner: {
              include: {
                claimedBy: {
                  select: userSelect,
                },
                createdBy: {
                  select: createdByVetSelect,
                },
              },
            },
          },
        },
      },
    },
  },
} satisfies Prisma.PrescriptionDefaultArgs
