import { Field, ObjectType } from '@nestjs/graphql';
import { ApiProperty } from '@nestjs/swagger';

@ObjectType()
export class MessageResponse {
  @Field(() => String, { description: 'Mensagem de resposta' })
  @ApiProperty({ description: 'Mensagem de resposta' })
  message: string;
}
