#pragma once

#include "CoreMinimal.h"
#include "JsonObjectConverter.h"
#include "SkillTimeline.generated.h"

USTRUCT(BlueprintType)
struct FSkillTimelineCuesItem
{
    GENERATED_BODY()
    UPROPERTY(EditAnywhere, BlueprintReadWrite)
    FString Group{};
    UPROPERTY(EditAnywhere, BlueprintReadWrite)
    FString Track{};
    UPROPERTY(EditAnywhere, BlueprintReadWrite)
    double Ms{};
    UPROPERTY(EditAnywhere, BlueprintReadWrite)
    double OffsetMs{};
};

USTRUCT(BlueprintType)
struct FSkillTimelineData
{
    GENERATED_BODY()
    UPROPERTY(EditAnywhere, BlueprintReadWrite)
    double Version{};
    UPROPERTY(EditAnywhere, BlueprintReadWrite)
    double Fps{};
    UPROPERTY(EditAnywhere, BlueprintReadWrite)
    double DurationMs{};
    UPROPERTY(EditAnywhere, BlueprintReadWrite)
    double ToleranceMs{};
    UPROPERTY(EditAnywhere, BlueprintReadWrite)
    TArray<FSkillTimelineCuesItem> Cues{};
};

namespace SkillTimeline
{
    inline bool Parse(const FString& Text, FSkillTimelineData& Data)
    {
        return FJsonObjectConverter::JsonObjectStringToUStruct(Text, &Data, 0, 0) && Data.Version == 1;
    }

    inline bool Write(const FSkillTimelineData& Data, FString& Text)
    {
        return FJsonObjectConverter::UStructToJsonObjectString(Data, Text);
    }
}
