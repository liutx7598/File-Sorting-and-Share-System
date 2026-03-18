import { Injectable, NotFoundException } from '@nestjs/common';
import { MockDatabaseService } from '../../database/mock-database.service';
import { CreatePersonDto } from './dto/create-person.dto';
import { UpdatePersonDto } from './dto/update-person.dto';

@Injectable()
export class PersonsService {
  constructor(private readonly db: MockDatabaseService) {}

  findAll() {
    return this.db.persons.map((person) => this.db.enrichPerson(person));
  }

  findOne(id: number) {
    const person = this.db.persons.find((item) => item.id === id);
    if (!person) {
      throw new NotFoundException('人员不存在');
    }

    const relatedPhotos = this.db.photos
      .filter((photo) => photo.recognizedPeople.includes(id))
      .map((photo) => this.db.enrichPhoto(photo));

    return {
      ...this.db.enrichPerson(person),
      relatedPhotos,
    };
  }

  create(dto: CreatePersonDto) {
    return this.db.createPerson({
      name: dto.name,
      employeeNo: dto.employeeNo,
      departmentId: dto.departmentId,
      title: dto.title,
      contact: dto.contact ?? '',
      avatarUrl: dto.avatarUrl ?? 'https://placehold.co/240x240/3A86FF/FFFFFF?text=NEW',
      status: 'ACTIVE',
      labels: ['待标注'],
      samplePhotos: [],
      featureStatus: 'PENDING',
    });
  }

  update(id: number, dto: UpdatePersonDto) {
    const person = this.db.persons.find((item) => item.id === id);
    if (!person) {
      throw new NotFoundException('人员不存在');
    }

    Object.assign(person, dto, { updatedAt: new Date().toISOString() });
    return this.db.enrichPerson(person);
  }

  addFaceSample(id: number, photoUrl: string) {
    const person = this.db.persons.find((item) => item.id === id);
    if (!person) {
      throw new NotFoundException('人员不存在');
    }

    person.samplePhotos.push(photoUrl);
    person.featureStatus = 'PENDING';
    person.updatedAt = new Date().toISOString();
    return this.db.enrichPerson(person);
  }

  rebuildFeatures(id: number) {
    const person = this.db.persons.find((item) => item.id === id);
    if (!person) {
      throw new NotFoundException('人员不存在');
    }

    person.featureStatus = 'READY';
    person.updatedAt = new Date().toISOString();
    return {
      success: true,
      personId: id,
      featureStatus: person.featureStatus,
      message: '特征向量已重新生成',
    };
  }
}
